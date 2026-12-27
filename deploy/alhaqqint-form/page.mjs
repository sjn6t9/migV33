import { createRequire } from "node:module";
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
var __require = /* #__PURE__ */ (() => createRequire(import.meta.url))();
// node_modules/react/cjs/react.production.js
/**
* @license React
* react.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var ReactNoopUpdateQueue = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, assign = Object.assign, emptyObject = {};
	function Component(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	Component.prototype.isReactComponent = {};
	Component.prototype.setState = function(partialState, callback) {
		if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, partialState, callback, "setState");
	};
	Component.prototype.forceUpdate = function(callback) {
		this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
	};
	function ComponentDummy() {}
	ComponentDummy.prototype = Component.prototype;
	function PureComponent(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
	pureComponentPrototype.constructor = PureComponent;
	assign(pureComponentPrototype, Component.prototype);
	pureComponentPrototype.isPureReactComponent = !0;
	var isArrayImpl = Array.isArray;
	function noop() {}
	var ReactSharedInternals = {
		H: null,
		A: null,
		T: null,
		S: null
	}, hasOwnProperty = Object.prototype.hasOwnProperty;
	function ReactElement(type, key, props) {
		var refProp = props.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== refProp ? refProp : null,
			props
		};
	}
	function cloneAndReplaceKey(oldElement, newKey) {
		return ReactElement(oldElement.type, newKey, oldElement.props);
	}
	function isValidElement(object) {
		return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
	}
	function escape(key) {
		var escaperLookup = {
			"=": "=0",
			":": "=2"
		};
		return "$" + key.replace(/[=:]/g, function(match) {
			return escaperLookup[match];
		});
	}
	var userProvidedKeyEscapeRegex = /\/+/g;
	function getElementKey(element, index) {
		return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
	}
	function resolveThenable(thenable) {
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected": throw thenable.reason;
			default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
				"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
			}, function(error) {
				"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			})), thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
			}
		}
		throw thenable;
	}
	function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
		var type = typeof children;
		if ("undefined" === type || "boolean" === type) children = null;
		var invokeCallback = !1;
		if (null === children) invokeCallback = !0;
		else switch (type) {
			case "bigint":
			case "string":
			case "number":
				invokeCallback = !0;
				break;
			case "object": switch (children.$$typeof) {
				case REACT_ELEMENT_TYPE:
				case REACT_PORTAL_TYPE:
					invokeCallback = !0;
					break;
				case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
			}
		}
		if (invokeCallback) return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
			return c;
		})) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
		invokeCallback = 0;
		var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
		if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if (i = getIteratorFn(children), "function" === typeof i) for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if ("object" === type) {
			if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
			array = String(children);
			throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
		}
		return invokeCallback;
	}
	function mapChildren(children, func, context) {
		if (null == children) return children;
		var result = [], count = 0;
		mapIntoArray(children, result, "", "", function(child) {
			return func.call(context, child, count++);
		});
		return result;
	}
	function lazyInitializer(payload) {
		if (-1 === payload._status) {
			var thenable = (0, payload._result)();
			thenable.then(function(moduleObject) {
				if (0 === payload._status || -1 === payload._status) payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
			}, function(error) {
				if (0 === payload._status || -1 === payload._status) payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			});
			-1 === payload._status && (payload._status = 0, payload._result = thenable);
		}
		if (1 === payload._status) return payload._result.default;
		throw payload._result;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	function startTransition(scope) {
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		try {
			var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
		} catch (error) {
			reportGlobalError(error);
		} finally {
			null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function addTransitionType(type) {
		var transition = ReactSharedInternals.T;
		if (null !== transition) {
			var transitionTypes = transition.types;
			null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
		} else startTransition(addTransitionType.bind(null, type));
	}
	var Children = {
		map: mapChildren,
		forEach: function(children, forEachFunc, forEachContext) {
			mapChildren(children, function() {
				forEachFunc.apply(this, arguments);
			}, forEachContext);
		},
		count: function(children) {
			var n = 0;
			mapChildren(children, function() {
				n++;
			});
			return n;
		},
		toArray: function(children) {
			return mapChildren(children, function(child) {
				return child;
			}) || [];
		},
		only: function(children) {
			if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
			return children;
		}
	};
	exports.Activity = REACT_ACTIVITY_TYPE;
	exports.Children = Children;
	exports.Component = Component;
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.Profiler = REACT_PROFILER_TYPE;
	exports.PureComponent = PureComponent;
	exports.StrictMode = REACT_STRICT_MODE_TYPE;
	exports.Suspense = REACT_SUSPENSE_TYPE;
	exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
	exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
	exports.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(size) {
			return ReactSharedInternals.H.useMemoCache(size);
		}
	};
	exports.addTransitionType = addTransitionType;
	exports.cache = function(fn) {
		return function() {
			return fn.apply(null, arguments);
		};
	};
	exports.cacheSignal = function() {
		return null;
	};
	exports.cloneElement = function(element, config, children) {
		if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
		var props = assign({}, element.props), key = element.key;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
		var propName = arguments.length - 2;
		if (1 === propName) props.children = children;
		else if (1 < propName) {
			for (var childArray = Array(propName), i = 0; i < propName; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		return ReactElement(element.type, key, props);
	};
	exports.createContext = function(defaultValue) {
		defaultValue = {
			$$typeof: REACT_CONTEXT_TYPE,
			_currentValue: defaultValue,
			_currentValue2: defaultValue,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		};
		defaultValue.Provider = defaultValue;
		defaultValue.Consumer = {
			$$typeof: REACT_CONSUMER_TYPE,
			_context: defaultValue
		};
		return defaultValue;
	};
	exports.createElement = function(type, config, children) {
		var propName, props = {}, key = null;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
		var childrenLength = arguments.length - 2;
		if (1 === childrenLength) props.children = children;
		else if (1 < childrenLength) {
			for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === props[propName] && (props[propName] = childrenLength[propName]);
		return ReactElement(type, key, props);
	};
	exports.createRef = function() {
		return { current: null };
	};
	exports.forwardRef = function(render) {
		return {
			$$typeof: REACT_FORWARD_REF_TYPE,
			render
		};
	};
	exports.isValidElement = isValidElement;
	exports.lazy = function(ctor) {
		return {
			$$typeof: REACT_LAZY_TYPE,
			_payload: {
				_status: -1,
				_result: ctor
			},
			_init: lazyInitializer
		};
	};
	exports.memo = function(type, compare) {
		return {
			$$typeof: REACT_MEMO_TYPE,
			type,
			compare: void 0 === compare ? null : compare
		};
	};
	exports.startTransition = startTransition;
	exports.unstable_useCacheRefresh = function() {
		return ReactSharedInternals.H.useCacheRefresh();
	};
	exports.use = function(usable) {
		return ReactSharedInternals.H.use(usable);
	};
	exports.useActionState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useActionState(action, initialState, permalink);
	};
	exports.useCallback = function(callback, deps) {
		return ReactSharedInternals.H.useCallback(callback, deps);
	};
	exports.useContext = function(Context) {
		return ReactSharedInternals.H.useContext(Context);
	};
	exports.useDebugValue = function() {};
	exports.useDeferredValue = function(value, initialValue) {
		return ReactSharedInternals.H.useDeferredValue(value, initialValue);
	};
	exports.useEffect = function(create, deps) {
		return ReactSharedInternals.H.useEffect(create, deps);
	};
	exports.useEffectEvent = function(callback) {
		return ReactSharedInternals.H.useEffectEvent(callback);
	};
	exports.useId = function() {
		return ReactSharedInternals.H.useId();
	};
	exports.useImperativeHandle = function(ref, create, deps) {
		return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
	};
	exports.useInsertionEffect = function(create, deps) {
		return ReactSharedInternals.H.useInsertionEffect(create, deps);
	};
	exports.useLayoutEffect = function(create, deps) {
		return ReactSharedInternals.H.useLayoutEffect(create, deps);
	};
	exports.useMemo = function(create, deps) {
		return ReactSharedInternals.H.useMemo(create, deps);
	};
	exports.useOptimistic = function(passthrough, reducer) {
		return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
	};
	exports.useReducer = function(reducer, initialArg, init) {
		return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
	};
	exports.useRef = function(initialValue) {
		return ReactSharedInternals.H.useRef(initialValue);
	};
	exports.useState = function(initialState) {
		return ReactSharedInternals.H.useState(initialState);
	};
	exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
		return ReactSharedInternals.H.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	};
	exports.useTransition = function() {
		return ReactSharedInternals.H.useTransition();
	};
	exports.version = "19.3.1";
}));
// node_modules/react/index.js
var require_react = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_production();
}));
// node_modules/react-dom/cjs/react-dom.production.js
/**
* @license React
* react-dom.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var React = require_react();
	function formatProdErrorMessage(code) {
		var url = "https://react.dev/errors/" + code;
		if (1 < arguments.length) {
			url += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
		}
		return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function noop() {}
	var Internals = {
		d: {
			f: noop,
			r: function() {
				throw Error(formatProdErrorMessage(522));
			},
			D: noop,
			C: noop,
			L: noop,
			m: noop,
			X: noop,
			S: noop,
			M: noop
		},
		p: 0,
		findDOMNode: null
	}, REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"), REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key");
	function createPortal$1(children, containerInfo, implementation) {
		var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
		return {
			$$typeof: REACT_PORTAL_TYPE,
			key: null == key ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
			children,
			containerInfo,
			implementation
		};
	}
	var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function getCrossOriginStringAs(as, input) {
		if ("font" === as) return "";
		if ("string" === typeof input) return "use-credentials" === input ? input : "";
	}
	exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
	exports.browser = function(reason) {
		return {
			$$typeof: REACT_RECOVERABLE_TYPE,
			_reason: reason
		};
	};
	exports.createPortal = function(children, container) {
		var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
		if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType) throw Error(formatProdErrorMessage(299));
		return createPortal$1(children, container, null, key);
	};
	exports.flushSync = function(fn) {
		var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
		try {
			if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
		} finally {
			ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
		}
	};
	exports.preconnect = function(href, options) {
		"string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
	};
	exports.prefetchDNS = function(href) {
		"string" === typeof href && Internals.d.D(href);
	};
	exports.preinit = function(href, options) {
		if ("string" === typeof href && options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
			"style" === as ? Internals.d.S(href, "string" === typeof options.precedence ? options.precedence : void 0, {
				crossOrigin,
				integrity,
				fetchPriority
			}) : "script" === as && Internals.d.X(href, {
				crossOrigin,
				integrity,
				fetchPriority,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0
			});
		}
	};
	exports.preinitModule = function(href, options) {
		if ("string" === typeof href) if ("object" === typeof options && null !== options) {
			if (null == options.as || "script" === options.as) {
				var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
				Internals.d.M(href, {
					crossOrigin,
					integrity: "string" === typeof options.integrity ? options.integrity : void 0,
					nonce: "string" === typeof options.nonce ? options.nonce : void 0,
					fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
				});
			}
		} else options ?? Internals.d.M(href);
	};
	exports.preload = function(href, options) {
		if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
			Internals.d.L(href, as, {
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				type: "string" === typeof options.type ? options.type : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
				referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
				imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
				imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
				media: "string" === typeof options.media ? options.media : void 0
			});
		}
	};
	exports.preloadModule = function(href, options) {
		if ("string" === typeof href) if (options) {
			var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
			Internals.d.m(href, {
				as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
			});
		} else Internals.d.m(href);
	};
	exports.requestFormReset = function(form) {
		Internals.d.r(form);
	};
	exports.unstable_batchedUpdates = function(fn, a) {
		return fn(a);
	};
	exports.useFormState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useFormState(action, initialState, permalink);
	};
	exports.useFormStatus = function() {
		return ReactSharedInternals.H.useHostTransitionStatus();
	};
	exports.version = "19.3.1";
}));
// node_modules/react-dom/index.js
var require_react_dom = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function checkDCE() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
		try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
		} catch (err) {
			console.error(err);
		}
	}
	checkDCE();
	module.exports = require_react_dom_production();
}));
// node_modules/react-dom/cjs/react-dom-server-legacy.node.production.js
/**
* @license React
* react-dom-server-legacy.node.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_server_legacy_node_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var React = require_react(), ReactDOM = require_react_dom(), REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_SCOPE_TYPE = Symbol.for("react.scope"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden"), REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key"), isArrayImpl = Array.isArray;
	function murmurhash3_32_gc(key, seed) {
		var remainder = key.length & 3;
		var bytes = key.length - remainder;
		var h1 = seed;
		for (seed = 0; seed < bytes;) {
			var k1 = key.charCodeAt(seed) & 255 | (key.charCodeAt(++seed) & 255) << 8 | (key.charCodeAt(++seed) & 255) << 16 | (key.charCodeAt(++seed) & 255) << 24;
			++seed;
			k1 = 0xcc9e2d51 * (k1 & 65535) + ((0xcc9e2d51 * (k1 >>> 16) & 65535) << 16) & 0xffffffff;
			k1 = k1 << 15 | k1 >>> 17;
			k1 = 461845907 * (k1 & 65535) + ((461845907 * (k1 >>> 16) & 65535) << 16) & 0xffffffff;
			h1 ^= k1;
			h1 = h1 << 13 | h1 >>> 19;
			h1 = 5 * (h1 & 65535) + ((5 * (h1 >>> 16) & 65535) << 16) & 0xffffffff;
			h1 = (h1 & 65535) + 27492 + (((h1 >>> 16) + 58964 & 65535) << 16);
		}
		k1 = 0;
		switch (remainder) {
			case 3: k1 ^= (key.charCodeAt(seed + 2) & 255) << 16;
			case 2: k1 ^= (key.charCodeAt(seed + 1) & 255) << 8;
			case 1: k1 ^= key.charCodeAt(seed) & 255, k1 = 0xcc9e2d51 * (k1 & 65535) + ((0xcc9e2d51 * (k1 >>> 16) & 65535) << 16) & 0xffffffff, k1 = k1 << 15 | k1 >>> 17, h1 ^= 461845907 * (k1 & 65535) + ((461845907 * (k1 >>> 16) & 65535) << 16) & 0xffffffff;
		}
		h1 ^= key.length;
		h1 ^= h1 >>> 16;
		h1 = 0x85ebca6b * (h1 & 65535) + ((0x85ebca6b * (h1 >>> 16) & 65535) << 16) & 0xffffffff;
		h1 ^= h1 >>> 13;
		h1 = 0xc2b2ae35 * (h1 & 65535) + ((0xc2b2ae35 * (h1 >>> 16) & 65535) << 16) & 0xffffffff;
		return (h1 ^ h1 >>> 16) >>> 0;
	}
	var assign = Object.assign, hasOwnProperty = Object.prototype.hasOwnProperty, VALID_ATTRIBUTE_NAME_REGEX = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), illegalAttributeNameCache = {}, validatedAttributeNameCache = {};
	function isAttributeNameSafe(attributeName) {
		if (hasOwnProperty.call(validatedAttributeNameCache, attributeName)) return !0;
		if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return !1;
		if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName)) return validatedAttributeNameCache[attributeName] = !0;
		illegalAttributeNameCache[attributeName] = !0;
		return !1;
	}
	var unitlessNumbers = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" ")), aliases = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), matchHtmlRegExp = /["'&<>]/;
	function escapeTextForBrowser(text) {
		if ("boolean" === typeof text || "number" === typeof text || "bigint" === typeof text) return "" + text;
		text = "" + text;
		var match = matchHtmlRegExp.exec(text);
		if (match) {
			var html = "", index, lastIndex = 0;
			for (index = match.index; index < text.length; index++) {
				switch (text.charCodeAt(index)) {
					case 34:
						match = "&quot;";
						break;
					case 38:
						match = "&amp;";
						break;
					case 39:
						match = "&#x27;";
						break;
					case 60:
						match = "&lt;";
						break;
					case 62:
						match = "&gt;";
						break;
					default: continue;
				}
				lastIndex !== index && (html += text.slice(lastIndex, index));
				lastIndex = index + 1;
				html += match;
			}
			text = lastIndex !== index ? html + text.slice(lastIndex, index) : html;
		}
		return text;
	}
	var uppercasePattern = /([A-Z])/g, msPattern = /^ms-/, isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function sanitizeURL(url) {
		return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
	}
	var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, sharedNotPendingObject = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, previousDispatcher = ReactDOMSharedInternals.d;
	ReactDOMSharedInternals.d = {
		f: previousDispatcher.f,
		r: previousDispatcher.r,
		D: prefetchDNS,
		C: preconnect,
		L: preload,
		m: preloadModule,
		X: preinitScript,
		S: preinitStyle,
		M: preinitModuleScript
	};
	var PRELOAD_NO_CREDS = [], currentlyFlushingRenderState = null, scriptRegex = /(<\/|<)(s)(cript)/gi;
	function scriptReplacer(match, prefix, s, suffix) {
		return "" + prefix + ("s" === s ? "\\u0073" : "\\u0053") + suffix;
	}
	function createResumableState(identifierPrefix, externalRuntimeConfig, bootstrapScriptContent, bootstrapScripts, bootstrapModules) {
		return {
			idPrefix: void 0 === identifierPrefix ? "" : identifierPrefix,
			nextFormID: 0,
			streamingFormat: 0,
			bootstrapScriptContent,
			bootstrapScripts,
			bootstrapModules,
			instructions: 0,
			hasBody: !1,
			hasHtml: !1,
			unknownResources: {},
			dnsResources: {},
			connectResources: {
				default: {},
				anonymous: {},
				credentials: {}
			},
			imageResources: {},
			styleResources: {},
			scriptResources: {},
			moduleUnknownResources: {},
			moduleScriptResources: {}
		};
	}
	function createFormatContext(insertionMode, selectedValue, tagScope, viewTransition) {
		return {
			insertionMode,
			selectedValue,
			tagScope,
			viewTransition
		};
	}
	function getChildFormatContext(parentContext, type, props) {
		var subtreeScope = parentContext.tagScope & -25;
		switch (type) {
			case "noscript": return createFormatContext(2, null, subtreeScope | 1, null);
			case "select": return createFormatContext(2, null != props.value ? props.value : props.defaultValue, subtreeScope, null);
			case "svg": return createFormatContext(4, null, subtreeScope, null);
			case "picture": return createFormatContext(2, null, subtreeScope | 2, null);
			case "math": return createFormatContext(5, null, subtreeScope, null);
			case "foreignObject": return createFormatContext(2, null, subtreeScope, null);
			case "table": return createFormatContext(6, null, subtreeScope, null);
			case "thead":
			case "tbody":
			case "tfoot": return createFormatContext(7, null, subtreeScope, null);
			case "colgroup": return createFormatContext(9, null, subtreeScope, null);
			case "tr": return createFormatContext(8, null, subtreeScope, null);
			case "head":
				if (2 > parentContext.insertionMode) return createFormatContext(3, null, subtreeScope, null);
				break;
			case "html": if (0 === parentContext.insertionMode) return createFormatContext(1, null, subtreeScope, null);
		}
		return 6 <= parentContext.insertionMode || 2 > parentContext.insertionMode ? createFormatContext(2, null, subtreeScope, null) : null !== parentContext.viewTransition || parentContext.tagScope !== subtreeScope ? createFormatContext(parentContext.insertionMode, parentContext.selectedValue, subtreeScope, null) : parentContext;
	}
	function getSuspenseViewTransition(parentViewTransition) {
		return null === parentViewTransition ? null : {
			update: parentViewTransition.update,
			enter: "none",
			exit: "none",
			share: parentViewTransition.update,
			parentEnter: "none",
			parentExit: "none",
			name: parentViewTransition.autoName,
			autoName: parentViewTransition.autoName,
			nameIdx: 0
		};
	}
	function getSuspenseFallbackFormatContext(resumableState, parentContext) {
		parentContext.tagScope & 32 && (resumableState.instructions |= 128);
		return createFormatContext(parentContext.insertionMode, parentContext.selectedValue, parentContext.tagScope | 12, getSuspenseViewTransition(parentContext.viewTransition));
	}
	function getSuspenseContentFormatContext(resumableState, parentContext) {
		resumableState = getSuspenseViewTransition(parentContext.viewTransition);
		var subtreeScope = parentContext.tagScope | 16;
		null !== resumableState && "none" !== resumableState.share && (subtreeScope |= 64);
		return createFormatContext(parentContext.insertionMode, parentContext.selectedValue, subtreeScope, resumableState);
	}
	function makeId(resumableState, treeId, localId) {
		resumableState = "_" + resumableState.idPrefix + "R_" + treeId;
		0 < localId && (resumableState += "H" + localId.toString(32));
		return resumableState + "_";
	}
	function pushViewTransitionAttributes(target, formatContext) {
		formatContext = formatContext.viewTransition;
		null !== formatContext && ("auto" !== formatContext.name && (pushStringAttribute(target, "vt-name", 0 === formatContext.nameIdx ? formatContext.name : formatContext.name + "_" + formatContext.nameIdx), formatContext.nameIdx++), pushStringAttribute(target, "vt-update", formatContext.update), "none" !== formatContext.enter && pushStringAttribute(target, "vt-enter", formatContext.enter), "none" !== formatContext.exit && pushStringAttribute(target, "vt-exit", formatContext.exit), "none" !== formatContext.share && pushStringAttribute(target, "vt-share", formatContext.share));
	}
	var styleNameCache = /* @__PURE__ */ new Map();
	function pushStyleAttribute(target, style) {
		if ("object" !== typeof style) throw Error("The `style` prop expects a mapping from style properties to values, not a string. For example, style={{marginRight: spacing + 'em'}} when using JSX.");
		var isFirst = !0, styleName;
		for (styleName in style) if (hasOwnProperty.call(style, styleName)) {
			var styleValue = style[styleName];
			if (null != styleValue && "boolean" !== typeof styleValue && "" !== styleValue) {
				if (0 === styleName.indexOf("--")) {
					var nameChunk = escapeTextForBrowser(styleName);
					styleValue = escapeTextForBrowser(("" + styleValue).trim());
				} else nameChunk = styleNameCache.get(styleName), void 0 === nameChunk && (nameChunk = escapeTextForBrowser(styleName.replace(uppercasePattern, "-$1").toLowerCase().replace(msPattern, "-ms-")), styleNameCache.set(styleName, nameChunk)), styleValue = "number" === typeof styleValue ? 0 === styleValue || unitlessNumbers.has(styleName) ? "" + styleValue : styleValue + "px" : escapeTextForBrowser(("" + styleValue).trim());
				isFirst ? (isFirst = !1, target.push(" style=\"", nameChunk, ":", styleValue)) : target.push(";", nameChunk, ":", styleValue);
			}
		}
		isFirst || target.push("\"");
	}
	function pushBooleanAttribute(target, name, value) {
		value && "function" !== typeof value && "symbol" !== typeof value && target.push(" ", name, "=\"\"");
	}
	function pushStringAttribute(target, name, value) {
		"function" !== typeof value && "symbol" !== typeof value && "boolean" !== typeof value && target.push(" ", name, "=\"", escapeTextForBrowser(value), "\"");
	}
	var actionJavaScriptURL = escapeTextForBrowser("javascript:throw new Error('React form unexpectedly submitted.')");
	function pushAdditionalFormField(value, key) {
		this.push("<input type=\"hidden\"");
		validateAdditionalFormField(value);
		pushStringAttribute(this, "name", key);
		pushStringAttribute(this, "value", value);
		this.push("/>");
	}
	function validateAdditionalFormField(value) {
		if ("string" !== typeof value) throw Error("File/Blob fields are not yet supported in progressive forms. Will fallback to client hydration.");
	}
	function getCustomFormFields(resumableState, formAction) {
		if ("function" === typeof formAction.$$FORM_ACTION) {
			var id = resumableState.nextFormID++;
			resumableState = resumableState.idPrefix + id;
			try {
				var customFields = formAction.$$FORM_ACTION(resumableState);
				if (customFields) customFields.data?.forEach(validateAdditionalFormField);
				return customFields;
			} catch (x) {
				if ("object" === typeof x && null !== x && "function" === typeof x.then) throw x;
			}
		}
		return null;
	}
	function pushFormActionAttribute(target, resumableState, renderState, formAction, formEncType, formMethod, formTarget, name) {
		var formData = null;
		if ("function" === typeof formAction) {
			var customFields = getCustomFormFields(resumableState, formAction);
			null !== customFields ? (name = customFields.name, formAction = customFields.action || "", formEncType = customFields.encType, formMethod = customFields.method, formTarget = customFields.target, formData = customFields.data) : (target.push(" ", "formAction", "=\"", actionJavaScriptURL, "\""), formTarget = formMethod = formEncType = formAction = name = null, injectFormReplayingRuntime(resumableState, renderState));
		}
		null != name && pushAttribute(target, "name", name);
		null != formAction && pushAttribute(target, "formAction", formAction);
		null != formEncType && pushAttribute(target, "formEncType", formEncType);
		null != formMethod && pushAttribute(target, "formMethod", formMethod);
		null != formTarget && pushAttribute(target, "formTarget", formTarget);
		return formData;
	}
	function pushAttribute(target, name, value) {
		switch (name) {
			case "className":
				pushStringAttribute(target, "class", value);
				break;
			case "tabIndex":
				pushStringAttribute(target, "tabindex", value);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				pushStringAttribute(target, name, value);
				break;
			case "style":
				pushStyleAttribute(target, value);
				break;
			case "src":
			case "href": if ("" === value) break;
			case "action":
			case "formAction":
				if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) break;
				value = sanitizeURL("" + value);
				target.push(" ", name, "=\"", escapeTextForBrowser(value), "\"");
				break;
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "ref": break;
			case "autoFocus":
			case "multiple":
			case "muted":
				pushBooleanAttribute(target, name.toLowerCase(), value);
				break;
			case "xlinkHref":
				if ("function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) break;
				value = sanitizeURL("" + value);
				target.push(" ", "xlink:href", "=\"", escapeTextForBrowser(value), "\"");
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				"function" !== typeof value && "symbol" !== typeof value && target.push(" ", name, "=\"", escapeTextForBrowser(value), "\"");
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				value && "function" !== typeof value && "symbol" !== typeof value && target.push(" ", name, "=\"\"");
				break;
			case "capture":
			case "download":
				!0 === value ? target.push(" ", name, "=\"\"") : !1 !== value && "function" !== typeof value && "symbol" !== typeof value && target.push(" ", name, "=\"", escapeTextForBrowser(value), "\"");
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				"function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value && target.push(" ", name, "=\"", escapeTextForBrowser(value), "\"");
				break;
			case "rowSpan":
			case "start":
				"function" === typeof value || "symbol" === typeof value || isNaN(value) || target.push(" ", name, "=\"", escapeTextForBrowser(value), "\"");
				break;
			case "xlinkActuate":
				pushStringAttribute(target, "xlink:actuate", value);
				break;
			case "xlinkArcrole":
				pushStringAttribute(target, "xlink:arcrole", value);
				break;
			case "xlinkRole":
				pushStringAttribute(target, "xlink:role", value);
				break;
			case "xlinkShow":
				pushStringAttribute(target, "xlink:show", value);
				break;
			case "xlinkTitle":
				pushStringAttribute(target, "xlink:title", value);
				break;
			case "xlinkType":
				pushStringAttribute(target, "xlink:type", value);
				break;
			case "xmlBase":
				pushStringAttribute(target, "xml:base", value);
				break;
			case "xmlLang":
				pushStringAttribute(target, "xml:lang", value);
				break;
			case "xmlSpace":
				pushStringAttribute(target, "xml:space", value);
				break;
			default: if (!(2 < name.length) || "o" !== name[0] && "O" !== name[0] || "n" !== name[1] && "N" !== name[1]) {
				if (name = aliases.get(name) || name, isAttributeNameSafe(name)) {
					switch (typeof value) {
						case "function":
						case "symbol": return;
						case "boolean":
							var prefix$8 = name.toLowerCase().slice(0, 5);
							if ("data-" !== prefix$8 && "aria-" !== prefix$8) return;
					}
					target.push(" ", name, "=\"", escapeTextForBrowser(value), "\"");
				}
			}
		}
	}
	function pushInnerHTML(target, innerHTML, children) {
		if (null != innerHTML) {
			if (null != children) throw Error("Can only set one of `children` or `props.dangerouslySetInnerHTML`.");
			if ("object" !== typeof innerHTML || !("__html" in innerHTML)) throw Error("`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information.");
			innerHTML = innerHTML.__html;
			null !== innerHTML && void 0 !== innerHTML && target.push("" + innerHTML);
		}
	}
	function flattenOptionChildren(children) {
		var content = "";
		React.Children.forEach(children, function(child) {
			null != child && (content += child);
		});
		return content;
	}
	function injectFormReplayingRuntime(resumableState, renderState) {
		if (0 === (resumableState.instructions & 16)) {
			resumableState.instructions |= 16;
			var preamble = renderState.preamble, bootstrapChunks = renderState.bootstrapChunks;
			(preamble.htmlChunks || preamble.headChunks) && 0 === bootstrapChunks.length ? (bootstrapChunks.push(renderState.startInlineScript), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(">", "addEventListener(\"submit\",function(a){if(!a.defaultPrevented){var b=a.target,d=a.submitter,c=b.action,e=d;if(d){var f=d.getAttribute(\"formAction\");null!=f&&(c=f,e=null)}\"javascript:throw new Error('React form unexpectedly submitted.')\"===c&&(a.preventDefault(),a=new FormData(b,e),c=b.ownerDocument||b,(c.$$reactFormReplay=c.$$reactFormReplay||[]).push(b,d,a))}});", "<\/script>")) : bootstrapChunks.unshift(renderState.startInlineScript, ">", "addEventListener(\"submit\",function(a){if(!a.defaultPrevented){var b=a.target,d=a.submitter,c=b.action,e=d;if(d){var f=d.getAttribute(\"formAction\");null!=f&&(c=f,e=null)}\"javascript:throw new Error('React form unexpectedly submitted.')\"===c&&(a.preventDefault(),a=new FormData(b,e),c=b.ownerDocument||b,(c.$$reactFormReplay=c.$$reactFormReplay||[]).push(b,d,a))}});", "<\/script>");
		}
	}
	function pushLinkImpl(target, props) {
		target.push(startChunkForTag("link"));
		for (var propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
				case "dangerouslySetInnerHTML": throw Error("link is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");
				default: pushAttribute(target, propKey, propValue);
			}
		}
		target.push("/>");
		return null;
	}
	var styleRegex = /(<\/|<)(s)(tyle)/gi;
	function styleReplacer(match, prefix, s, suffix) {
		return "" + prefix + ("s" === s ? "\\73 " : "\\53 ") + suffix;
	}
	function pushSelfClosing(target, props, tag, formatContext) {
		target.push(startChunkForTag(tag));
		for (var propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
				case "dangerouslySetInnerHTML": throw Error(tag + " is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");
				default: pushAttribute(target, propKey, propValue);
			}
		}
		pushViewTransitionAttributes(target, formatContext);
		target.push("/>");
		return null;
	}
	function pushTitleImpl(target, props) {
		target.push(startChunkForTag("title"));
		var children = null, innerHTML = null, propKey;
		for (propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
					children = propValue;
					break;
				case "dangerouslySetInnerHTML":
					innerHTML = propValue;
					break;
				default: pushAttribute(target, propKey, propValue);
			}
		}
		target.push(">");
		props = Array.isArray(children) ? 2 > children.length ? children[0] : null : children;
		"function" !== typeof props && "symbol" !== typeof props && null !== props && void 0 !== props && target.push(escapeTextForBrowser("" + props));
		pushInnerHTML(target, innerHTML, children);
		target.push(endChunkForTag("title"));
		return null;
	}
	function pushScriptImpl(target, props) {
		target.push(startChunkForTag("script"));
		var children = null, innerHTML = null, propKey;
		for (propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
					children = propValue;
					break;
				case "dangerouslySetInnerHTML":
					innerHTML = propValue;
					break;
				default: pushAttribute(target, propKey, propValue);
			}
		}
		target.push(">");
		pushInnerHTML(target, innerHTML, children);
		"string" === typeof children && target.push(("" + children).replace(scriptRegex, scriptReplacer));
		target.push(endChunkForTag("script"));
		return null;
	}
	function pushStartSingletonElement(target, props, tag, formatContext) {
		target.push(startChunkForTag(tag));
		var innerHTML = tag = null, propKey;
		for (propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
					tag = propValue;
					break;
				case "dangerouslySetInnerHTML":
					innerHTML = propValue;
					break;
				default: pushAttribute(target, propKey, propValue);
			}
		}
		pushViewTransitionAttributes(target, formatContext);
		target.push(">");
		pushInnerHTML(target, innerHTML, tag);
		return tag;
	}
	function pushStartGenericElement(target, props, tag, formatContext) {
		target.push(startChunkForTag(tag));
		var innerHTML = tag = null, propKey;
		for (propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
					tag = propValue;
					break;
				case "dangerouslySetInnerHTML":
					innerHTML = propValue;
					break;
				default: pushAttribute(target, propKey, propValue);
			}
		}
		pushViewTransitionAttributes(target, formatContext);
		target.push(">");
		pushInnerHTML(target, innerHTML, tag);
		return "string" === typeof tag ? (target.push(escapeTextForBrowser(tag)), null) : tag;
	}
	var VALID_TAG_REGEX = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, validatedTagCache = /* @__PURE__ */ new Map();
	function startChunkForTag(tag) {
		var tagStartChunk = validatedTagCache.get(tag);
		if (void 0 === tagStartChunk) {
			if (!VALID_TAG_REGEX.test(tag)) throw Error("Invalid tag: " + tag);
			tagStartChunk = "<" + tag;
			validatedTagCache.set(tag, tagStartChunk);
		}
		return tagStartChunk;
	}
	function pushStartInstance(target$jscomp$0, type, props, resumableState, renderState, preambleState, hoistableState, formatContext, textEmbedded) {
		switch (type) {
			case "div":
			case "span":
			case "svg":
			case "path": break;
			case "a":
				target$jscomp$0.push(startChunkForTag("a"));
				var children = null, innerHTML = null, propKey;
				for (propKey in props) if (hasOwnProperty.call(props, propKey)) {
					var propValue = props[propKey];
					if (null != propValue) switch (propKey) {
						case "children":
							children = propValue;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML = propValue;
							break;
						case "href":
							"" === propValue ? pushStringAttribute(target$jscomp$0, "href", "") : pushAttribute(target$jscomp$0, propKey, propValue);
							break;
						default: pushAttribute(target$jscomp$0, propKey, propValue);
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(">");
				pushInnerHTML(target$jscomp$0, innerHTML, children);
				if ("string" === typeof children) {
					target$jscomp$0.push(escapeTextForBrowser(children));
					var JSCompiler_inline_result = null;
				} else JSCompiler_inline_result = children;
				return JSCompiler_inline_result;
			case "g":
			case "p":
			case "li": break;
			case "select":
				target$jscomp$0.push(startChunkForTag("select"));
				var children$jscomp$0 = null, innerHTML$jscomp$0 = null, propKey$jscomp$0;
				for (propKey$jscomp$0 in props) if (hasOwnProperty.call(props, propKey$jscomp$0)) {
					var propValue$jscomp$0 = props[propKey$jscomp$0];
					if (null != propValue$jscomp$0) switch (propKey$jscomp$0) {
						case "children":
							children$jscomp$0 = propValue$jscomp$0;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$0 = propValue$jscomp$0;
							break;
						case "defaultValue":
						case "value": break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$0, propValue$jscomp$0);
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(">");
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$0, children$jscomp$0);
				return children$jscomp$0;
			case "option":
				var selectedValue = formatContext.selectedValue;
				target$jscomp$0.push(startChunkForTag("option"));
				var children$jscomp$1 = null, value = null, selected = null, innerHTML$jscomp$1 = null, propKey$jscomp$1;
				for (propKey$jscomp$1 in props) if (hasOwnProperty.call(props, propKey$jscomp$1)) {
					var propValue$jscomp$1 = props[propKey$jscomp$1];
					if (null != propValue$jscomp$1) switch (propKey$jscomp$1) {
						case "children":
							children$jscomp$1 = propValue$jscomp$1;
							break;
						case "selected":
							selected = propValue$jscomp$1;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$1 = propValue$jscomp$1;
							break;
						case "value": value = propValue$jscomp$1;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$1, propValue$jscomp$1);
					}
				}
				if (null != selectedValue) {
					var stringValue = null !== value ? "" + value : flattenOptionChildren(children$jscomp$1);
					if (isArrayImpl(selectedValue)) {
						for (var i = 0; i < selectedValue.length; i++) if ("" + selectedValue[i] === stringValue) {
							target$jscomp$0.push(" selected=\"\"");
							break;
						}
					} else "" + selectedValue === stringValue && target$jscomp$0.push(" selected=\"\"");
				} else selected && target$jscomp$0.push(" selected=\"\"");
				target$jscomp$0.push(">");
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$1, children$jscomp$1);
				return children$jscomp$1;
			case "textarea":
				target$jscomp$0.push(startChunkForTag("textarea"));
				var value$jscomp$0 = null, defaultValue = null, children$jscomp$2 = null, propKey$jscomp$2;
				for (propKey$jscomp$2 in props) if (hasOwnProperty.call(props, propKey$jscomp$2)) {
					var propValue$jscomp$2 = props[propKey$jscomp$2];
					if (null != propValue$jscomp$2) switch (propKey$jscomp$2) {
						case "children":
							children$jscomp$2 = propValue$jscomp$2;
							break;
						case "value":
							value$jscomp$0 = propValue$jscomp$2;
							break;
						case "defaultValue":
							defaultValue = propValue$jscomp$2;
							break;
						case "dangerouslySetInnerHTML": throw Error("`dangerouslySetInnerHTML` does not make sense on <textarea>.");
						default: pushAttribute(target$jscomp$0, propKey$jscomp$2, propValue$jscomp$2);
					}
				}
				null === value$jscomp$0 && null !== defaultValue && (value$jscomp$0 = defaultValue);
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(">");
				if (null != children$jscomp$2) {
					if (null != value$jscomp$0) throw Error("If you supply `defaultValue` on a <textarea>, do not pass children.");
					if (isArrayImpl(children$jscomp$2)) {
						if (1 < children$jscomp$2.length) throw Error("<textarea> can only have at most one child.");
						value$jscomp$0 = "" + children$jscomp$2[0];
					}
					value$jscomp$0 = "" + children$jscomp$2;
				}
				"string" === typeof value$jscomp$0 && "\n" === value$jscomp$0[0] && target$jscomp$0.push("\n");
				null !== value$jscomp$0 && target$jscomp$0.push(escapeTextForBrowser("" + value$jscomp$0));
				return null;
			case "input":
				target$jscomp$0.push(startChunkForTag("input"));
				var name = null, formAction = null, formEncType = null, formMethod = null, formTarget = null, value$jscomp$1 = null, defaultValue$jscomp$0 = null, checked = null, defaultChecked = null, propKey$jscomp$3;
				for (propKey$jscomp$3 in props) if (hasOwnProperty.call(props, propKey$jscomp$3)) {
					var propValue$jscomp$3 = props[propKey$jscomp$3];
					if (null != propValue$jscomp$3) switch (propKey$jscomp$3) {
						case "children":
						case "dangerouslySetInnerHTML": throw Error("input is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");
						case "name":
							name = propValue$jscomp$3;
							break;
						case "formAction":
							formAction = propValue$jscomp$3;
							break;
						case "formEncType":
							formEncType = propValue$jscomp$3;
							break;
						case "formMethod":
							formMethod = propValue$jscomp$3;
							break;
						case "formTarget":
							formTarget = propValue$jscomp$3;
							break;
						case "defaultChecked":
							defaultChecked = propValue$jscomp$3;
							break;
						case "defaultValue":
							defaultValue$jscomp$0 = propValue$jscomp$3;
							break;
						case "checked":
							checked = propValue$jscomp$3;
							break;
						case "value":
							value$jscomp$1 = propValue$jscomp$3;
							break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$3, propValue$jscomp$3);
					}
				}
				var formData = pushFormActionAttribute(target$jscomp$0, resumableState, renderState, formAction, formEncType, formMethod, formTarget, name);
				null !== checked ? pushBooleanAttribute(target$jscomp$0, "checked", checked) : null !== defaultChecked && pushBooleanAttribute(target$jscomp$0, "checked", defaultChecked);
				null !== value$jscomp$1 ? pushAttribute(target$jscomp$0, "value", value$jscomp$1) : null !== defaultValue$jscomp$0 && pushAttribute(target$jscomp$0, "value", defaultValue$jscomp$0);
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push("/>");
				formData?.forEach(pushAdditionalFormField, target$jscomp$0);
				return null;
			case "button":
				target$jscomp$0.push(startChunkForTag("button"));
				var children$jscomp$3 = null, innerHTML$jscomp$2 = null, name$jscomp$0 = null, formAction$jscomp$0 = null, formEncType$jscomp$0 = null, formMethod$jscomp$0 = null, formTarget$jscomp$0 = null, propKey$jscomp$4;
				for (propKey$jscomp$4 in props) if (hasOwnProperty.call(props, propKey$jscomp$4)) {
					var propValue$jscomp$4 = props[propKey$jscomp$4];
					if (null != propValue$jscomp$4) switch (propKey$jscomp$4) {
						case "children":
							children$jscomp$3 = propValue$jscomp$4;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$2 = propValue$jscomp$4;
							break;
						case "name":
							name$jscomp$0 = propValue$jscomp$4;
							break;
						case "formAction":
							formAction$jscomp$0 = propValue$jscomp$4;
							break;
						case "formEncType":
							formEncType$jscomp$0 = propValue$jscomp$4;
							break;
						case "formMethod":
							formMethod$jscomp$0 = propValue$jscomp$4;
							break;
						case "formTarget":
							formTarget$jscomp$0 = propValue$jscomp$4;
							break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$4, propValue$jscomp$4);
					}
				}
				var formData$jscomp$0 = pushFormActionAttribute(target$jscomp$0, resumableState, renderState, formAction$jscomp$0, formEncType$jscomp$0, formMethod$jscomp$0, formTarget$jscomp$0, name$jscomp$0);
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(">");
				formData$jscomp$0?.forEach(pushAdditionalFormField, target$jscomp$0);
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$2, children$jscomp$3);
				if ("string" === typeof children$jscomp$3) {
					target$jscomp$0.push(escapeTextForBrowser(children$jscomp$3));
					var JSCompiler_inline_result$jscomp$0 = null;
				} else JSCompiler_inline_result$jscomp$0 = children$jscomp$3;
				return JSCompiler_inline_result$jscomp$0;
			case "form":
				target$jscomp$0.push(startChunkForTag("form"));
				var children$jscomp$4 = null, innerHTML$jscomp$3 = null, formAction$jscomp$1 = null, formEncType$jscomp$1 = null, formMethod$jscomp$1 = null, formTarget$jscomp$1 = null, propKey$jscomp$5;
				for (propKey$jscomp$5 in props) if (hasOwnProperty.call(props, propKey$jscomp$5)) {
					var propValue$jscomp$5 = props[propKey$jscomp$5];
					if (null != propValue$jscomp$5) switch (propKey$jscomp$5) {
						case "children":
							children$jscomp$4 = propValue$jscomp$5;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$3 = propValue$jscomp$5;
							break;
						case "action":
							formAction$jscomp$1 = propValue$jscomp$5;
							break;
						case "encType":
							formEncType$jscomp$1 = propValue$jscomp$5;
							break;
						case "method":
							formMethod$jscomp$1 = propValue$jscomp$5;
							break;
						case "target":
							formTarget$jscomp$1 = propValue$jscomp$5;
							break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$5, propValue$jscomp$5);
					}
				}
				var formData$jscomp$1 = null, formActionName = null;
				if ("function" === typeof formAction$jscomp$1) {
					var customFields = getCustomFormFields(resumableState, formAction$jscomp$1);
					null !== customFields ? (formAction$jscomp$1 = customFields.action || "", formEncType$jscomp$1 = customFields.encType, formMethod$jscomp$1 = customFields.method, formTarget$jscomp$1 = customFields.target, formData$jscomp$1 = customFields.data, formActionName = customFields.name) : (target$jscomp$0.push(" ", "action", "=\"", actionJavaScriptURL, "\""), formTarget$jscomp$1 = formMethod$jscomp$1 = formEncType$jscomp$1 = formAction$jscomp$1 = null, injectFormReplayingRuntime(resumableState, renderState));
				}
				null != formAction$jscomp$1 && pushAttribute(target$jscomp$0, "action", formAction$jscomp$1);
				null != formEncType$jscomp$1 && pushAttribute(target$jscomp$0, "encType", formEncType$jscomp$1);
				null != formMethod$jscomp$1 && pushAttribute(target$jscomp$0, "method", formMethod$jscomp$1);
				null != formTarget$jscomp$1 && pushAttribute(target$jscomp$0, "target", formTarget$jscomp$1);
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(">");
				null !== formActionName && (target$jscomp$0.push("<input type=\"hidden\""), pushStringAttribute(target$jscomp$0, "name", formActionName), target$jscomp$0.push("/>"), formData$jscomp$1?.forEach(pushAdditionalFormField, target$jscomp$0));
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$3, children$jscomp$4);
				if ("string" === typeof children$jscomp$4) {
					target$jscomp$0.push(escapeTextForBrowser(children$jscomp$4));
					var JSCompiler_inline_result$jscomp$1 = null;
				} else JSCompiler_inline_result$jscomp$1 = children$jscomp$4;
				return JSCompiler_inline_result$jscomp$1;
			case "menuitem":
				target$jscomp$0.push(startChunkForTag("menuitem"));
				for (var propKey$jscomp$6 in props) if (hasOwnProperty.call(props, propKey$jscomp$6)) {
					var propValue$jscomp$6 = props[propKey$jscomp$6];
					if (null != propValue$jscomp$6) switch (propKey$jscomp$6) {
						case "children":
						case "dangerouslySetInnerHTML": throw Error("menuitems cannot have `children` nor `dangerouslySetInnerHTML`.");
						default: pushAttribute(target$jscomp$0, propKey$jscomp$6, propValue$jscomp$6);
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(">");
				return null;
			case "object":
				target$jscomp$0.push(startChunkForTag("object"));
				var children$jscomp$5 = null, innerHTML$jscomp$4 = null, propKey$jscomp$7;
				for (propKey$jscomp$7 in props) if (hasOwnProperty.call(props, propKey$jscomp$7)) {
					var propValue$jscomp$7 = props[propKey$jscomp$7];
					if (null != propValue$jscomp$7) switch (propKey$jscomp$7) {
						case "children":
							children$jscomp$5 = propValue$jscomp$7;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$4 = propValue$jscomp$7;
							break;
						case "data":
							var sanitizedValue = sanitizeURL("" + propValue$jscomp$7);
							if ("" === sanitizedValue) break;
							target$jscomp$0.push(" ", "data", "=\"", escapeTextForBrowser(sanitizedValue), "\"");
							break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$7, propValue$jscomp$7);
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(">");
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$4, children$jscomp$5);
				if ("string" === typeof children$jscomp$5) {
					target$jscomp$0.push(escapeTextForBrowser(children$jscomp$5));
					var JSCompiler_inline_result$jscomp$2 = null;
				} else JSCompiler_inline_result$jscomp$2 = children$jscomp$5;
				return JSCompiler_inline_result$jscomp$2;
			case "title":
				var noscriptTagInScope = formatContext.tagScope & 1, isFallback = formatContext.tagScope & 4;
				if (4 === formatContext.insertionMode || noscriptTagInScope || null != props.itemProp) var JSCompiler_inline_result$jscomp$3 = pushTitleImpl(target$jscomp$0, props);
				else isFallback ? JSCompiler_inline_result$jscomp$3 = null : (pushTitleImpl(renderState.hoistableChunks, props), JSCompiler_inline_result$jscomp$3 = void 0);
				return JSCompiler_inline_result$jscomp$3;
			case "link":
				var noscriptTagInScope$jscomp$0 = formatContext.tagScope & 1, isFallback$jscomp$0 = formatContext.tagScope & 4, rel = props.rel, href = props.href, precedence = props.precedence;
				if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$0 || null != props.itemProp || "string" !== typeof rel || "string" !== typeof href || "" === href) {
					pushLinkImpl(target$jscomp$0, props);
					var JSCompiler_inline_result$jscomp$4 = null;
				} else if ("stylesheet" === props.rel) if ("string" !== typeof precedence || null != props.disabled || props.onLoad || props.onError) JSCompiler_inline_result$jscomp$4 = pushLinkImpl(target$jscomp$0, props);
				else {
					var styleQueue = renderState.styles.get(precedence), resourceState = resumableState.styleResources.hasOwnProperty(href) ? resumableState.styleResources[href] : void 0;
					if (null !== resourceState) {
						resumableState.styleResources[href] = null;
						styleQueue || (styleQueue = {
							precedence: escapeTextForBrowser(precedence),
							rules: [],
							hrefs: [],
							sheets: /* @__PURE__ */ new Map()
						}, renderState.styles.set(precedence, styleQueue));
						var resource = {
							state: 0,
							props: assign({}, props, {
								"data-precedence": props.precedence,
								precedence: null
							})
						};
						if (resourceState) {
							2 === resourceState.length && adoptPreloadCredentials(resource.props, resourceState);
							var preloadResource = renderState.preloads.stylesheets.get(href);
							preloadResource && 0 < preloadResource.length ? preloadResource.length = 0 : resource.state = 1;
						}
						styleQueue.sheets.set(href, resource);
						hoistableState && hoistableState.stylesheets.add(resource);
					} else if (styleQueue) {
						var resource$9 = styleQueue.sheets.get(href);
						resource$9 && hoistableState && hoistableState.stylesheets.add(resource$9);
					}
					textEmbedded && target$jscomp$0.push("<!-- -->");
					JSCompiler_inline_result$jscomp$4 = null;
				}
				else props.onLoad || props.onError ? JSCompiler_inline_result$jscomp$4 = pushLinkImpl(target$jscomp$0, props) : (textEmbedded && target$jscomp$0.push("<!-- -->"), JSCompiler_inline_result$jscomp$4 = isFallback$jscomp$0 ? null : pushLinkImpl(renderState.hoistableChunks, props));
				return JSCompiler_inline_result$jscomp$4;
			case "script":
				var noscriptTagInScope$jscomp$1 = formatContext.tagScope & 1, asyncProp = props.async;
				if ("string" !== typeof props.src || !props.src || !asyncProp || "function" === typeof asyncProp || "symbol" === typeof asyncProp || props.onLoad || props.onError || 4 === formatContext.insertionMode || noscriptTagInScope$jscomp$1 || null != props.itemProp) var JSCompiler_inline_result$jscomp$5 = pushScriptImpl(target$jscomp$0, props);
				else {
					var key = props.src;
					if ("module" === props.type) {
						var resources = resumableState.moduleScriptResources;
						var preloads = renderState.preloads.moduleScripts;
					} else resources = resumableState.scriptResources, preloads = renderState.preloads.scripts;
					var resourceState$jscomp$0 = resources.hasOwnProperty(key) ? resources[key] : void 0;
					if (null !== resourceState$jscomp$0) {
						resources[key] = null;
						var scriptProps = props;
						if (resourceState$jscomp$0) {
							2 === resourceState$jscomp$0.length && (scriptProps = assign({}, props), adoptPreloadCredentials(scriptProps, resourceState$jscomp$0));
							var preloadResource$jscomp$0 = preloads.get(key);
							preloadResource$jscomp$0 && (preloadResource$jscomp$0.length = 0);
						}
						var resource$jscomp$0 = [];
						renderState.scripts.add(resource$jscomp$0);
						pushScriptImpl(resource$jscomp$0, scriptProps);
					}
					textEmbedded && target$jscomp$0.push("<!-- -->");
					JSCompiler_inline_result$jscomp$5 = null;
				}
				return JSCompiler_inline_result$jscomp$5;
			case "style":
				var noscriptTagInScope$jscomp$2 = formatContext.tagScope & 1, precedence$jscomp$0 = props.precedence, href$jscomp$0 = props.href, nonce = props.nonce;
				if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$2 || null != props.itemProp || "string" !== typeof precedence$jscomp$0 || "string" !== typeof href$jscomp$0 || "" === href$jscomp$0) {
					target$jscomp$0.push(startChunkForTag("style"));
					var children$jscomp$6 = null, innerHTML$jscomp$5 = null, propKey$jscomp$8;
					for (propKey$jscomp$8 in props) if (hasOwnProperty.call(props, propKey$jscomp$8)) {
						var propValue$jscomp$8 = props[propKey$jscomp$8];
						if (null != propValue$jscomp$8) switch (propKey$jscomp$8) {
							case "children":
								children$jscomp$6 = propValue$jscomp$8;
								break;
							case "dangerouslySetInnerHTML":
								innerHTML$jscomp$5 = propValue$jscomp$8;
								break;
							default: pushAttribute(target$jscomp$0, propKey$jscomp$8, propValue$jscomp$8);
						}
					}
					target$jscomp$0.push(">");
					var child = Array.isArray(children$jscomp$6) ? 2 > children$jscomp$6.length ? children$jscomp$6[0] : null : children$jscomp$6;
					"function" !== typeof child && "symbol" !== typeof child && null !== child && void 0 !== child && target$jscomp$0.push(("" + child).replace(styleRegex, styleReplacer));
					pushInnerHTML(target$jscomp$0, innerHTML$jscomp$5, children$jscomp$6);
					target$jscomp$0.push(endChunkForTag("style"));
					var JSCompiler_inline_result$jscomp$6 = null;
				} else {
					var styleQueue$jscomp$0 = renderState.styles.get(precedence$jscomp$0);
					if (null !== (resumableState.styleResources.hasOwnProperty(href$jscomp$0) ? resumableState.styleResources[href$jscomp$0] : void 0)) {
						resumableState.styleResources[href$jscomp$0] = null;
						styleQueue$jscomp$0 || (styleQueue$jscomp$0 = {
							precedence: escapeTextForBrowser(precedence$jscomp$0),
							rules: [],
							hrefs: [],
							sheets: /* @__PURE__ */ new Map()
						}, renderState.styles.set(precedence$jscomp$0, styleQueue$jscomp$0));
						var nonceStyle = renderState.nonce.style;
						if (!nonceStyle || nonceStyle === nonce) {
							styleQueue$jscomp$0.hrefs.push(escapeTextForBrowser(href$jscomp$0));
							var target = styleQueue$jscomp$0.rules, children$jscomp$7 = null, innerHTML$jscomp$6 = null, propKey$jscomp$9;
							for (propKey$jscomp$9 in props) if (hasOwnProperty.call(props, propKey$jscomp$9)) {
								var propValue$jscomp$9 = props[propKey$jscomp$9];
								if (null != propValue$jscomp$9) switch (propKey$jscomp$9) {
									case "children":
										children$jscomp$7 = propValue$jscomp$9;
										break;
									case "dangerouslySetInnerHTML": innerHTML$jscomp$6 = propValue$jscomp$9;
								}
							}
							var child$jscomp$0 = Array.isArray(children$jscomp$7) ? 2 > children$jscomp$7.length ? children$jscomp$7[0] : null : children$jscomp$7;
							"function" !== typeof child$jscomp$0 && "symbol" !== typeof child$jscomp$0 && null !== child$jscomp$0 && void 0 !== child$jscomp$0 && target.push(("" + child$jscomp$0).replace(styleRegex, styleReplacer));
							pushInnerHTML(target, innerHTML$jscomp$6, children$jscomp$7);
						}
					}
					styleQueue$jscomp$0 && hoistableState && hoistableState.styles.add(styleQueue$jscomp$0);
					textEmbedded && target$jscomp$0.push("<!-- -->");
					JSCompiler_inline_result$jscomp$6 = void 0;
				}
				return JSCompiler_inline_result$jscomp$6;
			case "meta":
				var noscriptTagInScope$jscomp$3 = formatContext.tagScope & 1, isFallback$jscomp$1 = formatContext.tagScope & 4;
				if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$3 || null != props.itemProp) var JSCompiler_inline_result$jscomp$7 = pushSelfClosing(target$jscomp$0, props, "meta", formatContext);
				else textEmbedded && target$jscomp$0.push("<!-- -->"), JSCompiler_inline_result$jscomp$7 = isFallback$jscomp$1 ? null : "string" === typeof props.charSet ? pushSelfClosing(renderState.charsetChunks, props, "meta", formatContext) : "viewport" === props.name ? pushSelfClosing(renderState.viewportChunks, props, "meta", formatContext) : pushSelfClosing(renderState.hoistableChunks, props, "meta", formatContext);
				return JSCompiler_inline_result$jscomp$7;
			case "listing":
			case "pre":
				target$jscomp$0.push(startChunkForTag(type));
				var children$jscomp$8 = null, innerHTML$jscomp$7 = null, propKey$jscomp$10;
				for (propKey$jscomp$10 in props) if (hasOwnProperty.call(props, propKey$jscomp$10)) {
					var propValue$jscomp$10 = props[propKey$jscomp$10];
					if (null != propValue$jscomp$10) switch (propKey$jscomp$10) {
						case "children":
							children$jscomp$8 = propValue$jscomp$10;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$7 = propValue$jscomp$10;
							break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$10, propValue$jscomp$10);
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(">");
				if (null != innerHTML$jscomp$7) {
					if (null != children$jscomp$8) throw Error("Can only set one of `children` or `props.dangerouslySetInnerHTML`.");
					if ("object" !== typeof innerHTML$jscomp$7 || !("__html" in innerHTML$jscomp$7)) throw Error("`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information.");
					var html = innerHTML$jscomp$7.__html;
					null !== html && void 0 !== html && ("string" === typeof html && 0 < html.length && "\n" === html[0] ? target$jscomp$0.push("\n", html) : target$jscomp$0.push("" + html));
				}
				"string" === typeof children$jscomp$8 && "\n" === children$jscomp$8[0] && target$jscomp$0.push("\n");
				return children$jscomp$8;
			case "img":
				var pictureOrNoScriptTagInScope = formatContext.tagScope & 3, src = props.src, srcSet = props.srcSet;
				if (!("lazy" === props.loading || !src && !srcSet || "string" !== typeof src && null != src || "string" !== typeof srcSet && null != srcSet || "low" === props.fetchPriority || pictureOrNoScriptTagInScope) && ("string" !== typeof src || ":" !== src[4] || "d" !== src[0] && "D" !== src[0] || "a" !== src[1] && "A" !== src[1] || "t" !== src[2] && "T" !== src[2] || "a" !== src[3] && "A" !== src[3]) && ("string" !== typeof srcSet || ":" !== srcSet[4] || "d" !== srcSet[0] && "D" !== srcSet[0] || "a" !== srcSet[1] && "A" !== srcSet[1] || "t" !== srcSet[2] && "T" !== srcSet[2] || "a" !== srcSet[3] && "A" !== srcSet[3])) {
					null !== hoistableState && formatContext.tagScope & 64 && (hoistableState.suspenseyImages = !0);
					var sizes = "string" === typeof props.sizes ? props.sizes : void 0, key$jscomp$0 = srcSet ? srcSet + "\n" + (sizes || "") : src, promotablePreloads = renderState.preloads.images, resource$jscomp$1 = promotablePreloads.get(key$jscomp$0);
					if (resource$jscomp$1) {
						if ("high" === props.fetchPriority || 10 > renderState.highImagePreloads.size) promotablePreloads.delete(key$jscomp$0), renderState.highImagePreloads.add(resource$jscomp$1);
					} else if (!resumableState.imageResources.hasOwnProperty(key$jscomp$0)) {
						resumableState.imageResources[key$jscomp$0] = PRELOAD_NO_CREDS;
						var input = props.crossOrigin;
						var JSCompiler_inline_result$jscomp$8 = "string" === typeof input ? "use-credentials" === input ? input : "" : void 0;
						var headers = renderState.headers, header;
						headers && 0 < headers.remainingCapacity && "string" !== typeof props.srcSet && ("high" === props.fetchPriority || 500 > headers.highImagePreloads.length) && (header = getPreloadAsHeader(src, "image", {
							imageSrcSet: props.srcSet,
							imageSizes: props.sizes,
							crossOrigin: JSCompiler_inline_result$jscomp$8,
							integrity: props.integrity,
							nonce: props.nonce,
							type: props.type,
							fetchPriority: props.fetchPriority,
							referrerPolicy: props.referrerPolicy
						}), 0 <= (headers.remainingCapacity -= header.length + 2)) ? (renderState.resets.image[key$jscomp$0] = PRELOAD_NO_CREDS, headers.highImagePreloads && (headers.highImagePreloads += ", "), headers.highImagePreloads += header) : (resource$jscomp$1 = [], pushLinkImpl(resource$jscomp$1, {
							rel: "preload",
							as: "image",
							href: srcSet ? void 0 : src,
							imageSrcSet: srcSet,
							imageSizes: sizes,
							crossOrigin: JSCompiler_inline_result$jscomp$8,
							integrity: props.integrity,
							type: props.type,
							fetchPriority: props.fetchPriority,
							referrerPolicy: props.referrerPolicy
						}), "high" === props.fetchPriority || 10 > renderState.highImagePreloads.size ? renderState.highImagePreloads.add(resource$jscomp$1) : (renderState.bulkPreloads.add(resource$jscomp$1), promotablePreloads.set(key$jscomp$0, resource$jscomp$1)));
					}
				}
				return pushSelfClosing(target$jscomp$0, props, "img", formatContext);
			case "base":
			case "area":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "param":
			case "source":
			case "track":
			case "wbr": return pushSelfClosing(target$jscomp$0, props, type, formatContext);
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": break;
			case "head":
				if (2 > formatContext.insertionMode) {
					var preamble = preambleState || renderState.preamble;
					if (preamble.headChunks) throw Error("The `<head>` tag may only be rendered once.");
					null !== preambleState && target$jscomp$0.push("<!--head-->");
					preamble.headChunks = [];
					var JSCompiler_inline_result$jscomp$9 = pushStartSingletonElement(preamble.headChunks, props, "head", formatContext);
				} else JSCompiler_inline_result$jscomp$9 = pushStartGenericElement(target$jscomp$0, props, "head", formatContext);
				return JSCompiler_inline_result$jscomp$9;
			case "body":
				if (2 > formatContext.insertionMode) {
					var preamble$jscomp$0 = preambleState || renderState.preamble;
					if (preamble$jscomp$0.bodyChunks) throw Error("The `<body>` tag may only be rendered once.");
					null !== preambleState && target$jscomp$0.push("<!--body-->");
					preamble$jscomp$0.bodyChunks = [];
					var JSCompiler_inline_result$jscomp$10 = pushStartSingletonElement(preamble$jscomp$0.bodyChunks, props, "body", formatContext);
				} else JSCompiler_inline_result$jscomp$10 = pushStartGenericElement(target$jscomp$0, props, "body", formatContext);
				return JSCompiler_inline_result$jscomp$10;
			case "html":
				if (0 === formatContext.insertionMode) {
					var preamble$jscomp$1 = preambleState || renderState.preamble;
					if (preamble$jscomp$1.htmlChunks) throw Error("The `<html>` tag may only be rendered once.");
					null !== preambleState && target$jscomp$0.push("<!--html-->");
					preamble$jscomp$1.htmlChunks = [""];
					var JSCompiler_inline_result$jscomp$11 = pushStartSingletonElement(preamble$jscomp$1.htmlChunks, props, "html", formatContext);
				} else JSCompiler_inline_result$jscomp$11 = pushStartGenericElement(target$jscomp$0, props, "html", formatContext);
				return JSCompiler_inline_result$jscomp$11;
			default: if (-1 !== type.indexOf("-")) {
				target$jscomp$0.push(startChunkForTag(type));
				var children$jscomp$9 = null, innerHTML$jscomp$8 = null, propKey$jscomp$11;
				for (propKey$jscomp$11 in props) if (hasOwnProperty.call(props, propKey$jscomp$11)) {
					var propValue$jscomp$11 = props[propKey$jscomp$11];
					if (null != propValue$jscomp$11) {
						var attributeName = propKey$jscomp$11;
						switch (propKey$jscomp$11) {
							case "children":
								children$jscomp$9 = propValue$jscomp$11;
								break;
							case "dangerouslySetInnerHTML":
								innerHTML$jscomp$8 = propValue$jscomp$11;
								break;
							case "style":
								pushStyleAttribute(target$jscomp$0, propValue$jscomp$11);
								break;
							case "suppressContentEditableWarning":
							case "suppressHydrationWarning":
							case "ref": break;
							case "className": attributeName = "class";
							default: if (isAttributeNameSafe(propKey$jscomp$11) && "function" !== typeof propValue$jscomp$11 && "symbol" !== typeof propValue$jscomp$11 && !1 !== propValue$jscomp$11) {
								if (!0 === propValue$jscomp$11) propValue$jscomp$11 = "";
								else if ("object" === typeof propValue$jscomp$11) continue;
								target$jscomp$0.push(" ", attributeName, "=\"", escapeTextForBrowser(propValue$jscomp$11), "\"");
							}
						}
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(">");
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$8, children$jscomp$9);
				return children$jscomp$9;
			}
		}
		return pushStartGenericElement(target$jscomp$0, props, type, formatContext);
	}
	var endTagCache = /* @__PURE__ */ new Map();
	function endChunkForTag(tag) {
		var chunk = endTagCache.get(tag);
		void 0 === chunk && (chunk = "</" + tag + ">", endTagCache.set(tag, chunk));
		return chunk;
	}
	function hoistPreambleState(renderState, preambleState) {
		renderState = renderState.preamble;
		null === renderState.htmlChunks && preambleState.htmlChunks && (renderState.htmlChunks = preambleState.htmlChunks);
		null === renderState.headChunks && preambleState.headChunks && (renderState.headChunks = preambleState.headChunks);
		null === renderState.bodyChunks && preambleState.bodyChunks && (renderState.bodyChunks = preambleState.bodyChunks);
	}
	function writeBootstrap(destination, renderState) {
		renderState = renderState.bootstrapChunks;
		for (var i = 0; i < renderState.length - 1; i++) destination.push(renderState[i]);
		return i < renderState.length ? (i = renderState[i], renderState.length = 0, destination.push(i)) : !0;
	}
	function writeStartPendingSuspenseBoundary(destination, renderState, id) {
		destination.push("<!--$?--><template id=\"");
		if (null === id) throw Error("An ID must have been assigned before we can complete the boundary.");
		destination.push(renderState.boundaryPrefix);
		renderState = id.toString(16);
		destination.push(renderState);
		return destination.push("\"></template>");
	}
	function writeStartSegment(destination, renderState, formatContext, id) {
		switch (formatContext.insertionMode) {
			case 0:
			case 1:
			case 3:
			case 2: return destination.push("<div hidden id=\""), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push("\">");
			case 4: return destination.push("<svg aria-hidden=\"true\" style=\"display:none\" id=\""), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push("\">");
			case 5: return destination.push("<math aria-hidden=\"true\" style=\"display:none\" id=\""), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push("\">");
			case 6: return destination.push("<table hidden id=\""), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push("\">");
			case 7: return destination.push("<table hidden><tbody id=\""), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push("\">");
			case 8: return destination.push("<table hidden><tr id=\""), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push("\">");
			case 9: return destination.push("<table hidden><colgroup id=\""), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push("\">");
			default: throw Error("Unknown insertion mode. This is a bug in React.");
		}
	}
	function writeEndSegment(destination, formatContext) {
		switch (formatContext.insertionMode) {
			case 0:
			case 1:
			case 3:
			case 2: return destination.push("</div>");
			case 4: return destination.push("</svg>");
			case 5: return destination.push("</math>");
			case 6: return destination.push("</table>");
			case 7: return destination.push("</tbody></table>");
			case 8: return destination.push("</tr></table>");
			case 9: return destination.push("</colgroup></table>");
			default: throw Error("Unknown insertion mode. This is a bug in React.");
		}
	}
	var regexForJSStringsInInstructionScripts = /[<\u2028\u2029]/g;
	function escapeJSStringsForInstructionScripts(input) {
		return JSON.stringify(input).replace(regexForJSStringsInInstructionScripts, function(match) {
			switch (match) {
				case "<": return "\\u003c";
				case "\u2028": return "\\u2028";
				case "\u2029": return "\\u2029";
				default: throw Error("escapeJSStringsForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React");
			}
		});
	}
	var regexForJSStringsInScripts = /[&><\u2028\u2029]/g;
	function escapeJSObjectForInstructionScripts(input) {
		return JSON.stringify(input).replace(regexForJSStringsInScripts, function(match) {
			switch (match) {
				case "&": return "\\u0026";
				case ">": return "\\u003e";
				case "<": return "\\u003c";
				case "\u2028": return "\\u2028";
				case "\u2029": return "\\u2029";
				default: throw Error("escapeJSObjectForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React");
			}
		});
	}
	var currentlyRenderingBoundaryHasStylesToHoist = !1, destinationHasCapacity = !0;
	function flushStyleTagsLateForBoundary(styleQueue) {
		var rules = styleQueue.rules, hrefs = styleQueue.hrefs, i = 0;
		if (hrefs.length) {
			this.push(currentlyFlushingRenderState.startInlineStyle);
			this.push(" media=\"not all\" data-precedence=\"");
			this.push(styleQueue.precedence);
			for (this.push("\" data-href=\""); i < hrefs.length - 1; i++) this.push(hrefs[i]), this.push(" ");
			this.push(hrefs[i]);
			this.push("\">");
			for (i = 0; i < rules.length; i++) this.push(rules[i]);
			destinationHasCapacity = this.push("</style>");
			currentlyRenderingBoundaryHasStylesToHoist = !0;
			rules.length = 0;
			hrefs.length = 0;
		}
	}
	function hasStylesToHoist(stylesheet) {
		return 2 !== stylesheet.state ? currentlyRenderingBoundaryHasStylesToHoist = !0 : !1;
	}
	function writeHoistablesForBoundary(destination, hoistableState, renderState) {
		currentlyRenderingBoundaryHasStylesToHoist = !1;
		destinationHasCapacity = !0;
		currentlyFlushingRenderState = renderState;
		hoistableState.styles.forEach(flushStyleTagsLateForBoundary, destination);
		currentlyFlushingRenderState = null;
		hoistableState.stylesheets.forEach(hasStylesToHoist);
		currentlyRenderingBoundaryHasStylesToHoist && (renderState.stylesToHoist = !0);
		return destinationHasCapacity;
	}
	function flushResource(resource) {
		for (var i = 0; i < resource.length; i++) this.push(resource[i]);
		resource.length = 0;
	}
	var stylesheetFlushingQueue = [];
	function flushStyleInPreamble(stylesheet) {
		pushLinkImpl(stylesheetFlushingQueue, stylesheet.props);
		for (var i = 0; i < stylesheetFlushingQueue.length; i++) this.push(stylesheetFlushingQueue[i]);
		stylesheetFlushingQueue.length = 0;
		stylesheet.state = 2;
	}
	function flushStylesInPreamble(styleQueue) {
		var hasStylesheets = 0 < styleQueue.sheets.size;
		styleQueue.sheets.forEach(flushStyleInPreamble, this);
		styleQueue.sheets.clear();
		var rules = styleQueue.rules, hrefs = styleQueue.hrefs;
		if (!hasStylesheets || hrefs.length) {
			this.push(currentlyFlushingRenderState.startInlineStyle);
			this.push(" data-precedence=\"");
			this.push(styleQueue.precedence);
			styleQueue = 0;
			if (hrefs.length) {
				for (this.push("\" data-href=\""); styleQueue < hrefs.length - 1; styleQueue++) this.push(hrefs[styleQueue]), this.push(" ");
				this.push(hrefs[styleQueue]);
			}
			this.push("\">");
			for (styleQueue = 0; styleQueue < rules.length; styleQueue++) this.push(rules[styleQueue]);
			this.push("</style>");
			rules.length = 0;
			hrefs.length = 0;
		}
	}
	function preloadLateStyle(stylesheet) {
		if (0 === stylesheet.state) {
			stylesheet.state = 1;
			var props = stylesheet.props;
			pushLinkImpl(stylesheetFlushingQueue, {
				rel: "preload",
				as: "style",
				href: stylesheet.props.href,
				crossOrigin: props.crossOrigin,
				fetchPriority: props.fetchPriority,
				integrity: props.integrity,
				media: props.media,
				hrefLang: props.hrefLang,
				referrerPolicy: props.referrerPolicy
			});
			for (stylesheet = 0; stylesheet < stylesheetFlushingQueue.length; stylesheet++) this.push(stylesheetFlushingQueue[stylesheet]);
			stylesheetFlushingQueue.length = 0;
		}
	}
	function preloadLateStyles(styleQueue) {
		styleQueue.sheets.forEach(preloadLateStyle, this);
		styleQueue.sheets.clear();
	}
	function pushCompletedShellIdAttribute(target, resumableState) {
		0 === (resumableState.instructions & 32) && (resumableState.instructions |= 32, target.push(" id=\"", escapeTextForBrowser("_" + resumableState.idPrefix + "R_"), "\""));
	}
	function writeStyleResourceDependenciesInJS(destination, hoistableState) {
		destination.push("[");
		var nextArrayOpenBrackChunk = "[";
		hoistableState.stylesheets.forEach(function(resource) {
			if (2 !== resource.state) if (3 === resource.state) destination.push(nextArrayOpenBrackChunk), resource = escapeJSObjectForInstructionScripts("" + resource.props.href), destination.push(resource), destination.push("]"), nextArrayOpenBrackChunk = ",[";
			else {
				destination.push(nextArrayOpenBrackChunk);
				var precedence = resource.props["data-precedence"], props = resource.props, coercedHref = sanitizeURL("" + resource.props.href);
				coercedHref = escapeJSObjectForInstructionScripts(coercedHref);
				destination.push(coercedHref);
				precedence = "" + precedence;
				destination.push(",");
				precedence = escapeJSObjectForInstructionScripts(precedence);
				destination.push(precedence);
				for (var propKey in props) if (hasOwnProperty.call(props, propKey) && (precedence = props[propKey], null != precedence)) switch (propKey) {
					case "href":
					case "rel":
					case "precedence":
					case "data-precedence": break;
					case "children":
					case "dangerouslySetInnerHTML": throw Error("link is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");
					default: writeStyleResourceAttributeInJS(destination, propKey, precedence);
				}
				destination.push("]");
				nextArrayOpenBrackChunk = ",[";
				resource.state = 3;
			}
		});
		destination.push("]");
	}
	function writeStyleResourceAttributeInJS(destination, name, value) {
		var attributeName = name.toLowerCase();
		switch (typeof value) {
			case "function":
			case "symbol": return;
		}
		switch (name) {
			case "innerHTML":
			case "dangerouslySetInnerHTML":
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "style":
			case "ref": return;
			case "className":
				attributeName = "class";
				name = "" + value;
				break;
			case "hidden":
				if (!1 === value) return;
				name = "";
				break;
			case "src":
			case "href":
				value = sanitizeURL(value);
				name = "" + value;
				break;
			default:
				if (2 < name.length && ("o" === name[0] || "O" === name[0]) && ("n" === name[1] || "N" === name[1]) || !isAttributeNameSafe(name)) return;
				name = "" + value;
		}
		destination.push(",");
		attributeName = escapeJSObjectForInstructionScripts(attributeName);
		destination.push(attributeName);
		destination.push(",");
		attributeName = escapeJSObjectForInstructionScripts(name);
		destination.push(attributeName);
	}
	function createHoistableState() {
		return {
			styles: /* @__PURE__ */ new Set(),
			stylesheets: /* @__PURE__ */ new Set(),
			suspenseyImages: !1
		};
	}
	function prefetchDNS(href) {
		var request = currentRequest ? currentRequest : null;
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if ("string" === typeof href && href) {
				if (!resumableState.dnsResources.hasOwnProperty(href)) {
					resumableState.dnsResources[href] = null;
					resumableState = renderState.headers;
					var header, JSCompiler_temp;
					if (JSCompiler_temp = resumableState && 0 < resumableState.remainingCapacity) JSCompiler_temp = (header = "<" + ("" + href).replace(regexForHrefInLinkHeaderURLContext, escapeHrefForLinkHeaderURLContextReplacer) + ">; rel=dns-prefetch", 0 <= (resumableState.remainingCapacity -= header.length + 2));
					JSCompiler_temp ? (renderState.resets.dns[href] = null, resumableState.preconnects && (resumableState.preconnects += ", "), resumableState.preconnects += header) : (header = [], pushLinkImpl(header, {
						href,
						rel: "dns-prefetch"
					}), renderState.preconnects.add(header));
				}
				enqueueFlush(request);
			}
		} else previousDispatcher.D(href);
	}
	function preconnect(href, crossOrigin) {
		var request = currentRequest ? currentRequest : null;
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if ("string" === typeof href && href) {
				var bucket = "use-credentials" === crossOrigin ? "credentials" : "string" === typeof crossOrigin ? "anonymous" : "default";
				if (!resumableState.connectResources[bucket].hasOwnProperty(href)) {
					resumableState.connectResources[bucket][href] = null;
					resumableState = renderState.headers;
					var header, JSCompiler_temp;
					if (JSCompiler_temp = resumableState && 0 < resumableState.remainingCapacity) {
						JSCompiler_temp = "<" + ("" + href).replace(regexForHrefInLinkHeaderURLContext, escapeHrefForLinkHeaderURLContextReplacer) + ">; rel=preconnect";
						if ("string" === typeof crossOrigin) {
							var escapedCrossOrigin = ("" + crossOrigin).replace(regexForLinkHeaderQuotedParamValueContext, escapeStringForLinkHeaderQuotedParamValueContextReplacer);
							JSCompiler_temp += "; crossorigin=\"" + escapedCrossOrigin + "\"";
						}
						JSCompiler_temp = (header = JSCompiler_temp, 0 <= (resumableState.remainingCapacity -= header.length + 2));
					}
					JSCompiler_temp ? (renderState.resets.connect[bucket][href] = null, resumableState.preconnects && (resumableState.preconnects += ", "), resumableState.preconnects += header) : (bucket = [], pushLinkImpl(bucket, {
						rel: "preconnect",
						href,
						crossOrigin
					}), renderState.preconnects.add(bucket));
				}
				enqueueFlush(request);
			}
		} else previousDispatcher.C(href, crossOrigin);
	}
	function preload(href, as, options) {
		var request = currentRequest ? currentRequest : null;
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if (as && href) {
				switch (as) {
					case "image":
						if (options) {
							var imageSrcSet = options.imageSrcSet;
							var imageSizes = options.imageSizes;
							var fetchPriority = options.fetchPriority;
						}
						var key = imageSrcSet ? imageSrcSet + "\n" + (imageSizes || "") : href;
						if (resumableState.imageResources.hasOwnProperty(key)) return;
						resumableState.imageResources[key] = PRELOAD_NO_CREDS;
						resumableState = renderState.headers;
						var header;
						resumableState && 0 < resumableState.remainingCapacity && "string" !== typeof imageSrcSet && "high" === fetchPriority && (header = getPreloadAsHeader(href, as, options), 0 <= (resumableState.remainingCapacity -= header.length + 2)) ? (renderState.resets.image[key] = PRELOAD_NO_CREDS, resumableState.highImagePreloads && (resumableState.highImagePreloads += ", "), resumableState.highImagePreloads += header) : (resumableState = [], pushLinkImpl(resumableState, assign({
							rel: "preload",
							href: imageSrcSet ? void 0 : href,
							as
						}, options)), "high" === fetchPriority ? renderState.highImagePreloads.add(resumableState) : (renderState.bulkPreloads.add(resumableState), renderState.preloads.images.set(key, resumableState)));
						break;
					case "style":
						if (resumableState.styleResources.hasOwnProperty(href)) return;
						imageSrcSet = [];
						pushLinkImpl(imageSrcSet, assign({
							rel: "preload",
							href,
							as
						}, options));
						resumableState.styleResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
						renderState.preloads.stylesheets.set(href, imageSrcSet);
						renderState.bulkPreloads.add(imageSrcSet);
						break;
					case "script":
						if (resumableState.scriptResources.hasOwnProperty(href)) return;
						imageSrcSet = [];
						renderState.preloads.scripts.set(href, imageSrcSet);
						renderState.bulkPreloads.add(imageSrcSet);
						pushLinkImpl(imageSrcSet, assign({
							rel: "preload",
							href,
							as
						}, options));
						resumableState.scriptResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
						break;
					default:
						if (resumableState.unknownResources.hasOwnProperty(as)) {
							if (imageSrcSet = resumableState.unknownResources[as], imageSrcSet.hasOwnProperty(href)) return;
						} else imageSrcSet = {}, resumableState.unknownResources[as] = imageSrcSet;
						imageSrcSet[href] = PRELOAD_NO_CREDS;
						if ((resumableState = renderState.headers) && 0 < resumableState.remainingCapacity && "font" === as && (key = getPreloadAsHeader(href, as, options), 0 <= (resumableState.remainingCapacity -= key.length + 2))) renderState.resets.font[href] = PRELOAD_NO_CREDS, resumableState.fontPreloads && (resumableState.fontPreloads += ", "), resumableState.fontPreloads += key;
						else switch (resumableState = [], href = assign({
							rel: "preload",
							href,
							as
						}, options), pushLinkImpl(resumableState, href), as) {
							case "font":
								renderState.fontPreloads.add(resumableState);
								break;
							default: renderState.bulkPreloads.add(resumableState);
						}
				}
				enqueueFlush(request);
			}
		} else previousDispatcher.L(href, as, options);
	}
	function preloadModule(href, options) {
		var request = currentRequest ? currentRequest : null;
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if (href) {
				var as = options && "string" === typeof options.as ? options.as : "script";
				switch (as) {
					case "script":
						if (resumableState.moduleScriptResources.hasOwnProperty(href)) return;
						as = [];
						resumableState.moduleScriptResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
						renderState.preloads.moduleScripts.set(href, as);
						break;
					default:
						if (resumableState.moduleUnknownResources.hasOwnProperty(as)) {
							var resources = resumableState.moduleUnknownResources[as];
							if (resources.hasOwnProperty(href)) return;
						} else resources = {}, resumableState.moduleUnknownResources[as] = resources;
						as = [];
						resources[href] = PRELOAD_NO_CREDS;
				}
				pushLinkImpl(as, assign({
					rel: "modulepreload",
					href
				}, options));
				renderState.bulkPreloads.add(as);
				enqueueFlush(request);
			}
		} else previousDispatcher.m(href, options);
	}
	function preinitStyle(href, precedence, options) {
		var request = currentRequest ? currentRequest : null;
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if (href) {
				precedence = precedence || "default";
				var styleQueue = renderState.styles.get(precedence), resourceState = resumableState.styleResources.hasOwnProperty(href) ? resumableState.styleResources[href] : void 0;
				null !== resourceState && (resumableState.styleResources[href] = null, styleQueue || (styleQueue = {
					precedence: escapeTextForBrowser(precedence),
					rules: [],
					hrefs: [],
					sheets: /* @__PURE__ */ new Map()
				}, renderState.styles.set(precedence, styleQueue)), precedence = {
					state: 0,
					props: assign({
						rel: "stylesheet",
						href,
						"data-precedence": precedence
					}, options)
				}, resourceState && (2 === resourceState.length && adoptPreloadCredentials(precedence.props, resourceState), (renderState = renderState.preloads.stylesheets.get(href)) && 0 < renderState.length ? renderState.length = 0 : precedence.state = 1), styleQueue.sheets.set(href, precedence), enqueueFlush(request));
			}
		} else previousDispatcher.S(href, precedence, options);
	}
	function preinitScript(src, options) {
		var request = currentRequest ? currentRequest : null;
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if (src) {
				var resourceState = resumableState.scriptResources.hasOwnProperty(src) ? resumableState.scriptResources[src] : void 0;
				null !== resourceState && (resumableState.scriptResources[src] = null, options = assign({
					src,
					async: !0
				}, options), resourceState && (2 === resourceState.length && adoptPreloadCredentials(options, resourceState), src = renderState.preloads.scripts.get(src)) && (src.length = 0), src = [], renderState.scripts.add(src), pushScriptImpl(src, options), enqueueFlush(request));
			}
		} else previousDispatcher.X(src, options);
	}
	function preinitModuleScript(src, options) {
		var request = currentRequest ? currentRequest : null;
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if (src) {
				var resourceState = resumableState.moduleScriptResources.hasOwnProperty(src) ? resumableState.moduleScriptResources[src] : void 0;
				null !== resourceState && (resumableState.moduleScriptResources[src] = null, options = assign({
					src,
					type: "module",
					async: !0
				}, options), resourceState && (2 === resourceState.length && adoptPreloadCredentials(options, resourceState), src = renderState.preloads.moduleScripts.get(src)) && (src.length = 0), src = [], renderState.scripts.add(src), pushScriptImpl(src, options), enqueueFlush(request));
			}
		} else previousDispatcher.M(src, options);
	}
	function adoptPreloadCredentials(target, preloadState) {
		target.crossOrigin ??= preloadState[0];
		target.integrity ??= preloadState[1];
	}
	function getPreloadAsHeader(href, as, params) {
		href = ("" + href).replace(regexForHrefInLinkHeaderURLContext, escapeHrefForLinkHeaderURLContextReplacer);
		as = ("" + as).replace(regexForLinkHeaderQuotedParamValueContext, escapeStringForLinkHeaderQuotedParamValueContextReplacer);
		as = "<" + href + ">; rel=preload; as=\"" + as + "\"";
		for (var paramName in params) hasOwnProperty.call(params, paramName) && (href = params[paramName], "string" === typeof href && (as += "; " + paramName.toLowerCase() + "=\"" + ("" + href).replace(regexForLinkHeaderQuotedParamValueContext, escapeStringForLinkHeaderQuotedParamValueContextReplacer) + "\""));
		return as;
	}
	var regexForHrefInLinkHeaderURLContext = /[<>\r\n]/g;
	function escapeHrefForLinkHeaderURLContextReplacer(match) {
		switch (match) {
			case "<": return "%3C";
			case ">": return "%3E";
			case "\n": return "%0A";
			case "\r": return "%0D";
			default: throw Error("escapeLinkHrefForHeaderContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React");
		}
	}
	var regexForLinkHeaderQuotedParamValueContext = /["';,\r\n]/g;
	function escapeStringForLinkHeaderQuotedParamValueContextReplacer(match) {
		switch (match) {
			case "\"": return "%22";
			case "'": return "%27";
			case ";": return "%3B";
			case ",": return "%2C";
			case "\n": return "%0A";
			case "\r": return "%0D";
			default: throw Error("escapeStringForLinkHeaderQuotedParamValueContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React");
		}
	}
	function hoistStyleQueueDependency(styleQueue) {
		this.styles.add(styleQueue);
	}
	function hoistStylesheetDependency(stylesheet) {
		this.stylesheets.add(stylesheet);
	}
	function hoistHoistables(parentState, childState) {
		childState.styles.forEach(hoistStyleQueueDependency, parentState);
		childState.stylesheets.forEach(hoistStylesheetDependency, parentState);
		childState.suspenseyImages && (parentState.suspenseyImages = !0);
	}
	function createRenderState(resumableState, generateStaticMarkup) {
		var idPrefix = resumableState.idPrefix, bootstrapChunks = [], bootstrapScriptContent = resumableState.bootstrapScriptContent, bootstrapScripts = resumableState.bootstrapScripts, bootstrapModules = resumableState.bootstrapModules;
		void 0 !== bootstrapScriptContent && (bootstrapChunks.push("<script"), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(">", ("" + bootstrapScriptContent).replace(scriptRegex, scriptReplacer), "<\/script>"));
		bootstrapScriptContent = idPrefix + "P:";
		var JSCompiler_object_inline_segmentPrefix_1724 = idPrefix + "S:";
		idPrefix += "B:";
		var JSCompiler_object_inline_preconnects_1738 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_fontPreloads_1739 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_highImagePreloads_1740 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_styles_1741 = /* @__PURE__ */ new Map(), JSCompiler_object_inline_bootstrapScripts_1742 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_scripts_1743 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_bulkPreloads_1744 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_preloads_1745 = {
			images: /* @__PURE__ */ new Map(),
			stylesheets: /* @__PURE__ */ new Map(),
			scripts: /* @__PURE__ */ new Map(),
			moduleScripts: /* @__PURE__ */ new Map()
		};
		if (void 0 !== bootstrapScripts) for (var i = 0; i < bootstrapScripts.length; i++) {
			var scriptConfig = bootstrapScripts[i], src, crossOrigin = void 0, integrity = void 0, props = {
				rel: "preload",
				as: "script",
				fetchPriority: "low",
				nonce: void 0
			};
			"string" === typeof scriptConfig ? props.href = src = scriptConfig : (props.href = src = scriptConfig.src, props.integrity = integrity = "string" === typeof scriptConfig.integrity ? scriptConfig.integrity : void 0, props.crossOrigin = crossOrigin = "string" === typeof scriptConfig || null == scriptConfig.crossOrigin ? void 0 : "use-credentials" === scriptConfig.crossOrigin ? "use-credentials" : "");
			scriptConfig = resumableState;
			var href = src;
			scriptConfig.scriptResources[href] = null;
			scriptConfig.moduleScriptResources[href] = null;
			scriptConfig = [];
			pushLinkImpl(scriptConfig, props);
			JSCompiler_object_inline_bootstrapScripts_1742.add(scriptConfig);
			bootstrapChunks.push("<script src=\"", escapeTextForBrowser(src), "\"");
			"string" === typeof integrity && bootstrapChunks.push(" integrity=\"", escapeTextForBrowser(integrity), "\"");
			"string" === typeof crossOrigin && bootstrapChunks.push(" crossorigin=\"", escapeTextForBrowser(crossOrigin), "\"");
			pushCompletedShellIdAttribute(bootstrapChunks, resumableState);
			bootstrapChunks.push(" async=\"\"><\/script>");
		}
		if (void 0 !== bootstrapModules) for (bootstrapScripts = 0; bootstrapScripts < bootstrapModules.length; bootstrapScripts++) props = bootstrapModules[bootstrapScripts], crossOrigin = src = void 0, integrity = {
			rel: "modulepreload",
			fetchPriority: "low",
			nonce: void 0
		}, "string" === typeof props ? integrity.href = i = props : (integrity.href = i = props.src, integrity.integrity = crossOrigin = "string" === typeof props.integrity ? props.integrity : void 0, integrity.crossOrigin = src = "string" === typeof props || null == props.crossOrigin ? void 0 : "use-credentials" === props.crossOrigin ? "use-credentials" : ""), props = resumableState, scriptConfig = i, props.scriptResources[scriptConfig] = null, props.moduleScriptResources[scriptConfig] = null, props = [], pushLinkImpl(props, integrity), JSCompiler_object_inline_bootstrapScripts_1742.add(props), bootstrapChunks.push("<script type=\"module\" src=\"", escapeTextForBrowser(i), "\""), "string" === typeof crossOrigin && bootstrapChunks.push(" integrity=\"", escapeTextForBrowser(crossOrigin), "\""), "string" === typeof src && bootstrapChunks.push(" crossorigin=\"", escapeTextForBrowser(src), "\""), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(" async=\"\"><\/script>");
		return {
			placeholderPrefix: bootstrapScriptContent,
			segmentPrefix: JSCompiler_object_inline_segmentPrefix_1724,
			boundaryPrefix: idPrefix,
			startInlineScript: "<script",
			startInlineStyle: "<style",
			preamble: {
				htmlChunks: null,
				headChunks: null,
				bodyChunks: null
			},
			externalRuntimeScript: null,
			bootstrapChunks,
			importMapChunks: [],
			onHeaders: void 0,
			headers: null,
			resets: {
				font: {},
				dns: {},
				connect: {
					default: {},
					anonymous: {},
					credentials: {}
				},
				image: {},
				style: {}
			},
			charsetChunks: [],
			viewportChunks: [],
			hoistableChunks: [],
			preconnects: JSCompiler_object_inline_preconnects_1738,
			fontPreloads: JSCompiler_object_inline_fontPreloads_1739,
			highImagePreloads: JSCompiler_object_inline_highImagePreloads_1740,
			styles: JSCompiler_object_inline_styles_1741,
			bootstrapScripts: JSCompiler_object_inline_bootstrapScripts_1742,
			scripts: JSCompiler_object_inline_scripts_1743,
			bulkPreloads: JSCompiler_object_inline_bulkPreloads_1744,
			preloads: JSCompiler_object_inline_preloads_1745,
			nonce: {
				script: void 0,
				style: void 0
			},
			stylesToHoist: !1,
			generateStaticMarkup
		};
	}
	function pushTextInstance(target, text, renderState, textEmbedded) {
		if (renderState.generateStaticMarkup) return target.push(escapeTextForBrowser(text)), !1;
		"" === text ? target = textEmbedded : (textEmbedded && target.push("<!-- -->"), target.push(escapeTextForBrowser(text)), target = !0);
		return target;
	}
	function pushSegmentFinale(target, renderState, lastPushedText, textEmbedded) {
		renderState.generateStaticMarkup || lastPushedText && textEmbedded && target.push("<!-- -->");
	}
	var bind = Function.prototype.bind, REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
	function getComponentNameFromType(type) {
		if (null == type) return null;
		if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
		if ("string" === typeof type) return type;
		switch (type) {
			case REACT_FRAGMENT_TYPE: return "Fragment";
			case REACT_PROFILER_TYPE: return "Profiler";
			case REACT_STRICT_MODE_TYPE: return "StrictMode";
			case REACT_SUSPENSE_TYPE: return "Suspense";
			case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
			case REACT_ACTIVITY_TYPE: return "Activity";
			case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
		}
		if ("object" === typeof type) switch (type.$$typeof) {
			case REACT_PORTAL_TYPE: return "Portal";
			case REACT_CONTEXT_TYPE: return type.displayName || "Context";
			case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
			case REACT_FORWARD_REF_TYPE:
				var innerType = type.render;
				type = type.displayName;
				type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
				return type;
			case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
			case REACT_LAZY_TYPE:
				innerType = type._payload;
				type = type._init;
				try {
					return getComponentNameFromType(type(innerType));
				} catch (x) {}
		}
		return null;
	}
	var emptyContextObject = {}, currentActiveSnapshot = null;
	function popToNearestCommonAncestor(prev, next) {
		if (prev !== next) {
			prev.context._currentValue2 = prev.parentValue;
			prev = prev.parent;
			var parentNext = next.parent;
			if (null === prev) {
				if (null !== parentNext) throw Error("The stacks must reach the root at the same time. This is a bug in React.");
			} else {
				if (null === parentNext) throw Error("The stacks must reach the root at the same time. This is a bug in React.");
				popToNearestCommonAncestor(prev, parentNext);
			}
			next.context._currentValue2 = next.value;
		}
	}
	function popAllPrevious(prev) {
		prev.context._currentValue2 = prev.parentValue;
		prev = prev.parent;
		null !== prev && popAllPrevious(prev);
	}
	function pushAllNext(next) {
		var parentNext = next.parent;
		null !== parentNext && pushAllNext(parentNext);
		next.context._currentValue2 = next.value;
	}
	function popPreviousToCommonLevel(prev, next) {
		prev.context._currentValue2 = prev.parentValue;
		prev = prev.parent;
		if (null === prev) throw Error("The depth must equal at least at zero before reaching the root. This is a bug in React.");
		prev.depth === next.depth ? popToNearestCommonAncestor(prev, next) : popPreviousToCommonLevel(prev, next);
	}
	function popNextToCommonLevel(prev, next) {
		var parentNext = next.parent;
		if (null === parentNext) throw Error("The depth must equal at least at zero before reaching the root. This is a bug in React.");
		prev.depth === parentNext.depth ? popToNearestCommonAncestor(prev, parentNext) : popNextToCommonLevel(prev, parentNext);
		next.context._currentValue2 = next.value;
	}
	function switchContext(newSnapshot) {
		var prev = currentActiveSnapshot;
		prev !== newSnapshot && (null === prev ? pushAllNext(newSnapshot) : null === newSnapshot ? popAllPrevious(prev) : prev.depth === newSnapshot.depth ? popToNearestCommonAncestor(prev, newSnapshot) : prev.depth > newSnapshot.depth ? popPreviousToCommonLevel(prev, newSnapshot) : popNextToCommonLevel(prev, newSnapshot), currentActiveSnapshot = newSnapshot);
	}
	var classComponentUpdater = {
		enqueueSetState: function(inst, payload) {
			inst = inst._reactInternals;
			null !== inst.queue && inst.queue.push(payload);
		},
		enqueueReplaceState: function(inst, payload) {
			inst = inst._reactInternals;
			inst.replace = !0;
			inst.queue = [payload];
		},
		enqueueForceUpdate: function() {}
	}, emptyTreeContext = {
		id: 1,
		overflow: ""
	};
	function getTreeId(context) {
		var overflow = context.overflow;
		context = context.id;
		return (context & ~(1 << 32 - clz32(context) - 1)).toString(32) + overflow;
	}
	function pushTreeContext(baseContext, totalChildren, index) {
		var baseIdWithLeadingBit = baseContext.id;
		baseContext = baseContext.overflow;
		var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
		baseIdWithLeadingBit &= ~(1 << baseLength);
		index += 1;
		var length = 32 - clz32(totalChildren) + baseLength;
		if (30 < length) {
			var numberOfOverflowBits = baseLength - baseLength % 5;
			length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
			baseIdWithLeadingBit >>= numberOfOverflowBits;
			baseLength -= numberOfOverflowBits;
			return {
				id: 1 << 32 - clz32(totalChildren) + baseLength | index << baseLength | baseIdWithLeadingBit,
				overflow: length + baseContext
			};
		}
		return {
			id: 1 << length | index << baseLength | baseIdWithLeadingBit,
			overflow: baseContext
		};
	}
	var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback, log = Math.log, LN2 = Math.LN2;
	function clz32Fallback(x) {
		x >>>= 0;
		return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
	}
	function noop() {}
	var SuspenseException = Error("Suspense Exception: This is not a real error! It's an implementation detail of `use` to interrupt the current render. You must either rethrow it immediately, or move the `use` call outside of the `try/catch` block. Capturing without rethrowing will lead to unexpected behavior.\n\nTo handle async errors, wrap your component in an error boundary, or call the promise's `.catch` method and pass the result to `use`.");
	function trackUsedThenable(thenableState, thenable, index) {
		index = thenableState[index];
		void 0 === index ? thenableState.push(thenable) : index !== thenable && (thenable.then(noop, noop), thenable = index);
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected":
				thenableState = thenable.reason;
				if (void 0 === thenableState && !("reason" in thenable)) throw Error("A rejected Promise was passed to React without a `reason` property. React threw a generic error from where the Promise was used to assist in identifying the problematic Promise. Make sure that instrumented Promises correctly set the `reason` property when setting `status` to `'rejected'`.");
				throw thenableState;
			default:
				"string" === typeof thenable.status ? thenable.then(noop, noop) : (thenableState = thenable, thenableState.status = "pending", thenableState.then(function(fulfilledValue) {
					if ("pending" === thenable.status) {
						var fulfilledThenable = thenable;
						fulfilledThenable.status = "fulfilled";
						fulfilledThenable.value = fulfilledValue;
					}
				}, function(error) {
					if ("pending" === thenable.status) {
						var rejectedThenable = thenable;
						rejectedThenable.status = "rejected";
						rejectedThenable.reason = error;
					}
				}));
				switch (thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenable.reason;
				}
				suspendedThenable = thenable;
				throw SuspenseException;
		}
	}
	var suspendedThenable = null;
	function getSuspendedThenable() {
		if (null === suspendedThenable) throw Error("Expected a suspended thenable. This is a bug in React. Please file an issue.");
		var thenable = suspendedThenable;
		suspendedThenable = null;
		return thenable;
	}
	function is(x, y) {
		return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
	}
	var objectIs = "function" === typeof Object.is ? Object.is : is, currentlyRenderingComponent = null, currentlyRenderingTask = null, currentlyRenderingRequest = null, currentlyRenderingKeyPath = null, firstWorkInProgressHook = null, workInProgressHook = null, isReRender = !1, didScheduleRenderPhaseUpdate = !1, localIdCounter = 0, actionStateCounter = 0, actionStateMatchingIndex = -1, thenableIndexCounter = 0, thenableState = null;
	function createRecoverableError(recoverable) {
		recoverable = recoverable._reason;
		if ("function" === typeof recoverable) try {
			var initializedReason = recoverable();
		} catch ($jscomp$unused$catch) {
			initializedReason = "The reason for browser-only rendering could not be determined because its initializer threw.";
		}
		else initializedReason = recoverable;
		initializedReason = Error("Browser-only rendering was requested by `browser()`.", void 0 === recoverable ? void 0 : { cause: initializedReason });
		Object.defineProperty(initializedReason, REACT_RECOVERABLE_TYPE, { value: !0 });
		return initializedReason;
	}
	function isRecoverableError(error) {
		return "object" !== typeof error || null === error ? !1 : !0 === error[REACT_RECOVERABLE_TYPE];
	}
	function cloneRecoverableErrorAsFatal(recoverableError) {
		var fatalRecoverableError = Error("The server render could not complete because client rendering was requested outside a Suspense boundary. See this error's cause for additional details.", hasOwnProperty.call(recoverableError, "cause") ? { cause: recoverableError.cause } : void 0);
		recoverableError = recoverableError.stack;
		if (void 0 !== recoverableError) {
			var frameStart = recoverableError.indexOf("\n");
			fatalRecoverableError.stack = fatalRecoverableError.name + ": " + fatalRecoverableError.message + (-1 === frameStart ? "" : recoverableError.slice(frameStart));
		} else fatalRecoverableError.stack = void 0;
		return fatalRecoverableError;
	}
	var renderPhaseUpdates = null, numberOfReRenders = 0;
	function resolveCurrentlyRenderingComponent() {
		if (null === currentlyRenderingComponent) throw Error("Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.");
		return currentlyRenderingComponent;
	}
	function createHook() {
		if (0 < numberOfReRenders) throw Error("Rendered more hooks than during the previous render");
		return {
			memoizedState: null,
			queue: null,
			next: null
		};
	}
	function createWorkInProgressHook() {
		null === workInProgressHook ? null === firstWorkInProgressHook ? (isReRender = !1, firstWorkInProgressHook = workInProgressHook = createHook()) : (isReRender = !0, workInProgressHook = firstWorkInProgressHook) : null === workInProgressHook.next ? (isReRender = !1, workInProgressHook = workInProgressHook.next = createHook()) : (isReRender = !0, workInProgressHook = workInProgressHook.next);
		return workInProgressHook;
	}
	function getThenableStateAfterSuspending() {
		var state = thenableState;
		thenableState = null;
		return state;
	}
	function resetHooksState() {
		currentlyRenderingKeyPath = currentlyRenderingRequest = currentlyRenderingTask = currentlyRenderingComponent = null;
		didScheduleRenderPhaseUpdate = !1;
		firstWorkInProgressHook = null;
		numberOfReRenders = 0;
		workInProgressHook = renderPhaseUpdates = null;
	}
	function basicStateReducer(state, action) {
		return "function" === typeof action ? action(state) : action;
	}
	function useReducer(reducer, initialArg, init) {
		currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
		workInProgressHook = createWorkInProgressHook();
		if (isReRender) {
			var queue = workInProgressHook.queue;
			initialArg = queue.dispatch;
			if (null !== renderPhaseUpdates && (init = renderPhaseUpdates.get(queue), void 0 !== init)) {
				renderPhaseUpdates.delete(queue);
				queue = workInProgressHook.memoizedState;
				do
					queue = reducer(queue, init.action), init = init.next;
				while (null !== init);
				workInProgressHook.memoizedState = queue;
				return [queue, initialArg];
			}
			return [workInProgressHook.memoizedState, initialArg];
		}
		reducer = reducer === basicStateReducer ? "function" === typeof initialArg ? initialArg() : initialArg : void 0 !== init ? init(initialArg) : initialArg;
		workInProgressHook.memoizedState = reducer;
		reducer = workInProgressHook.queue = {
			last: null,
			dispatch: null
		};
		reducer = reducer.dispatch = dispatchAction.bind(null, currentlyRenderingComponent, reducer);
		return [workInProgressHook.memoizedState, reducer];
	}
	function useMemo(nextCreate, deps) {
		currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
		workInProgressHook = createWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		if (null !== workInProgressHook) {
			var prevState = workInProgressHook.memoizedState;
			if (null !== prevState && null !== deps) {
				var prevDeps = prevState[1];
				a: if (null === prevDeps) prevDeps = !1;
				else {
					for (var i = 0; i < prevDeps.length && i < deps.length; i++) if (!objectIs(deps[i], prevDeps[i])) {
						prevDeps = !1;
						break a;
					}
					prevDeps = !0;
				}
				if (prevDeps) return prevState[0];
			}
		}
		nextCreate = nextCreate();
		workInProgressHook.memoizedState = [nextCreate, deps];
		return nextCreate;
	}
	function dispatchAction(componentIdentity, queue, action) {
		if (25 <= numberOfReRenders) throw Error("Too many re-renders. React limits the number of renders to prevent an infinite loop.");
		if (componentIdentity === currentlyRenderingComponent) if (didScheduleRenderPhaseUpdate = !0, componentIdentity = {
			action,
			next: null
		}, null === renderPhaseUpdates && (renderPhaseUpdates = /* @__PURE__ */ new Map()), action = renderPhaseUpdates.get(queue), void 0 === action) renderPhaseUpdates.set(queue, componentIdentity);
		else {
			for (queue = action; null !== queue.next;) queue = queue.next;
			queue.next = componentIdentity;
		}
	}
	function throwOnUseEffectEventCall() {
		throw Error("A function wrapped in useEffectEvent can't be called during rendering.");
	}
	function unsupportedStartTransition() {
		throw Error("startTransition cannot be called during server rendering.");
	}
	function unsupportedSetOptimisticState() {
		throw Error("Cannot update optimistic state while rendering.");
	}
	function useActionState(action, initialState, permalink) {
		resolveCurrentlyRenderingComponent();
		var actionStateHookIndex = actionStateCounter++, request = currentlyRenderingRequest;
		if ("function" === typeof action.$$FORM_ACTION) {
			var nextPostbackStateKey = null, componentKeyPath = currentlyRenderingKeyPath;
			request = request.formState;
			var isSignatureEqual = action.$$IS_SIGNATURE_EQUAL;
			if (null !== request && "function" === typeof isSignatureEqual) {
				var postbackKey = request[1];
				isSignatureEqual.call(action, request[2], request[3]) && (nextPostbackStateKey = void 0 !== permalink ? "p" + permalink : "k" + murmurhash3_32_gc(JSON.stringify([
					componentKeyPath,
					null,
					actionStateHookIndex
				]), 0), postbackKey === nextPostbackStateKey && (actionStateMatchingIndex = actionStateHookIndex, initialState = request[0]));
			}
			var boundAction = action.bind(null, initialState);
			action = function(payload) {
				boundAction(payload);
			};
			"function" === typeof boundAction.$$FORM_ACTION && (action.$$FORM_ACTION = function(prefix) {
				prefix = boundAction.$$FORM_ACTION(prefix);
				void 0 !== permalink && (permalink += "", prefix.action = permalink);
				var formData = prefix.data;
				formData && (null === nextPostbackStateKey && (nextPostbackStateKey = void 0 !== permalink ? "p" + permalink : "k" + murmurhash3_32_gc(JSON.stringify([
					componentKeyPath,
					null,
					actionStateHookIndex
				]), 0)), formData.append("$ACTION_KEY", nextPostbackStateKey));
				return prefix;
			});
			return [
				initialState,
				action,
				!1
			];
		}
		var boundAction$22 = action.bind(null, initialState);
		return [
			initialState,
			function(payload) {
				boundAction$22(payload);
			},
			!1
		];
	}
	function unwrapThenable(thenable) {
		var index = thenableIndexCounter;
		thenableIndexCounter += 1;
		null === thenableState && (thenableState = []);
		return trackUsedThenable(thenableState, thenable, index);
	}
	function unsupportedRefresh() {
		throw Error("Cache cannot be refreshed during server rendering.");
	}
	var HooksDispatcher = {
		readContext: function(context) {
			return context._currentValue2;
		},
		use: function(usable) {
			if (null !== usable && "object" === typeof usable) {
				if ("function" === typeof usable.then) return unwrapThenable(usable);
				if (usable.$$typeof === REACT_RECOVERABLE_TYPE) throw createRecoverableError(usable);
				if (usable.$$typeof === REACT_CONTEXT_TYPE) return usable._currentValue2;
			}
			throw Error("An unsupported type was passed to use(): " + String(usable));
		},
		useContext: function(context) {
			resolveCurrentlyRenderingComponent();
			return context._currentValue2;
		},
		useMemo,
		useReducer,
		useRef: function(initialValue) {
			currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
			workInProgressHook = createWorkInProgressHook();
			var previousRef = workInProgressHook.memoizedState;
			return null === previousRef ? (initialValue = { current: initialValue }, workInProgressHook.memoizedState = initialValue) : previousRef;
		},
		useState: function(initialState) {
			return useReducer(basicStateReducer, initialState);
		},
		useInsertionEffect: noop,
		useLayoutEffect: noop,
		useCallback: function(callback, deps) {
			return useMemo(function() {
				return callback;
			}, deps);
		},
		useImperativeHandle: noop,
		useEffect: noop,
		useDebugValue: noop,
		useDeferredValue: function(value, initialValue) {
			resolveCurrentlyRenderingComponent();
			return void 0 !== initialValue ? initialValue : value;
		},
		useTransition: function() {
			resolveCurrentlyRenderingComponent();
			return [!1, unsupportedStartTransition];
		},
		useId: function() {
			var treeId = getTreeId(currentlyRenderingTask.treeContext), resumableState = currentResumableState;
			if (null === resumableState) throw Error("Invalid hook call. Hooks can only be called inside of the body of a function component.");
			return makeId(resumableState, treeId, localIdCounter++);
		},
		useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
			if (void 0 === getServerSnapshot) throw Error("Missing getServerSnapshot, which is required for server-rendered content. Will revert to client rendering.");
			return getServerSnapshot();
		},
		useOptimistic: function(passthrough) {
			resolveCurrentlyRenderingComponent();
			return [passthrough, unsupportedSetOptimisticState];
		},
		useActionState,
		useFormState: useActionState,
		useHostTransitionStatus: function() {
			resolveCurrentlyRenderingComponent();
			return sharedNotPendingObject;
		},
		useMemoCache: function(size) {
			for (var data = Array(size), i = 0; i < size; i++) data[i] = REACT_MEMO_CACHE_SENTINEL;
			return data;
		},
		useCacheRefresh: function() {
			return unsupportedRefresh;
		},
		useEffectEvent: function() {
			return throwOnUseEffectEventCall;
		}
	}, currentResumableState = null, DefaultAsyncDispatcher = {
		getCacheForType: function() {
			throw Error("Not implemented.");
		},
		cacheSignal: function() {
			throw Error("Not implemented.");
		}
	}, prefix, suffix;
	function describeBuiltInComponentFrame(name) {
		if (void 0 === prefix) try {
			throw Error();
		} catch (x) {
			var match = x.stack.trim().match(/\n( *(at )?)/);
			prefix = match && match[1] || "";
			suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + prefix + name + suffix;
	}
	var reentry = !1;
	function describeNativeComponentFrame(fn, construct) {
		if (!fn || reentry) return "";
		reentry = !0;
		var previousPrepareStackTrace = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var RunInRootFrame = { DetermineComponentFrameRoot: function() {
				try {
					if (construct) {
						var Fake = function() {
							throw Error();
						};
						Object.defineProperty(Fake.prototype, "props", { set: function() {
							throw Error();
						} });
						if ("object" === typeof Reflect && Reflect.construct) {
							try {
								Reflect.construct(Fake, []);
							} catch (x) {
								var control = x;
							}
							Reflect.construct(fn, [], Fake);
						} else {
							try {
								Fake.call();
							} catch (x$24) {
								control = x$24;
							}
							Fake = !1;
							try {
								var prevProps = Object.getOwnPropertyDescriptor(fn.prototype, "props");
								Object.defineProperty(fn.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								});
								Fake = !0;
								new fn();
							} finally {
								Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
							}
						}
					} else {
						try {
							throw Error();
						} catch (x$25) {
							control = x$25;
						}
						(Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {});
					}
				} catch (sample) {
					if (sample && control && "string" === typeof sample.stack) return [sample.stack, control.stack];
				}
				return [null, null];
			} };
			RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var namePropDescriptor = Object.getOwnPropertyDescriptor(RunInRootFrame.DetermineComponentFrameRoot, "name");
			namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(RunInRootFrame.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
			if (sampleStack && controlStack) {
				var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
				for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot");) RunInRootFrame++;
				for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes("DetermineComponentFrameRoot");) namePropDescriptor++;
				if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length) for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor];) namePropDescriptor--;
				for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--) if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
					if (1 !== RunInRootFrame || 1 !== namePropDescriptor) do
						if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
							var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
							fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
							return frame;
						}
					while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
					break;
				}
			}
		} finally {
			reentry = !1, Error.prepareStackTrace = previousPrepareStackTrace;
		}
		return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
	}
	function describeComponentStackByType(type) {
		if ("string" === typeof type) return describeBuiltInComponentFrame(type);
		if ("function" === typeof type) return type.prototype && type.prototype.isReactComponent ? describeNativeComponentFrame(type, !0) : describeNativeComponentFrame(type, !1);
		if ("object" === typeof type && null !== type) {
			switch (type.$$typeof) {
				case REACT_FORWARD_REF_TYPE: return describeNativeComponentFrame(type.render, !1);
				case REACT_MEMO_TYPE: return describeNativeComponentFrame(type.type, !1);
				case REACT_LAZY_TYPE:
					var lazyComponent = type, payload = lazyComponent._payload;
					lazyComponent = lazyComponent._init;
					try {
						type = lazyComponent(payload);
					} catch (x) {
						return describeBuiltInComponentFrame("Lazy");
					}
					return describeComponentStackByType(type);
			}
			if ("string" === typeof type.name) {
				a: {
					payload = type.name;
					lazyComponent = type.env;
					var location = type.debugLocation;
					if (null != location && (type = Error.prepareStackTrace, Error.prepareStackTrace = void 0, location = location.stack, Error.prepareStackTrace = type, location.startsWith("Error: react-stack-top-frame\n") && (location = location.slice(29)), type = location.indexOf("\n"), -1 !== type && (location = location.slice(type + 1)), type = location.indexOf("react_stack_bottom_frame"), -1 !== type && (type = location.lastIndexOf("\n", type)), type = -1 !== type ? location = location.slice(0, type) : "", location = type.lastIndexOf("\n"), type = -1 === location ? type : type.slice(location + 1), -1 !== type.indexOf(payload))) {
						payload = "\n" + type;
						break a;
					}
					payload = describeBuiltInComponentFrame(payload + (lazyComponent ? " [" + lazyComponent + "]" : ""));
				}
				return payload;
			}
		}
		switch (type) {
			case REACT_SUSPENSE_LIST_TYPE: return describeBuiltInComponentFrame("SuspenseList");
			case REACT_SUSPENSE_TYPE: return describeBuiltInComponentFrame("Suspense");
			case REACT_VIEW_TRANSITION_TYPE: return describeBuiltInComponentFrame("ViewTransition");
		}
		return "";
	}
	function isEligibleForOutlining(request, boundary) {
		return (500 < boundary.byteSize || boundary.defer) && null === boundary.preamble;
	}
	function defaultErrorHandler(error) {
		if ("object" === typeof error && null !== error && "string" === typeof error.environmentName) {
			var JSCompiler_inline_result = error.environmentName;
			error = [error].slice(0);
			"string" === typeof error[0] ? error.splice(0, 1, "[%s] " + error[0], " " + JSCompiler_inline_result + " ") : error.splice(0, 0, "[%s]", " " + JSCompiler_inline_result + " ");
			error.unshift(console);
			JSCompiler_inline_result = bind.apply(console.error, error);
			JSCompiler_inline_result();
		} else console.error(error);
		return null;
	}
	function RequestInstance(resumableState, renderState, rootFormatContext, progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, formState) {
		var abortSet = /* @__PURE__ */ new Set();
		this.destination = null;
		this.flushScheduled = !1;
		this.resumableState = resumableState;
		this.renderState = renderState;
		this.rootFormatContext = rootFormatContext;
		this.progressiveChunkSize = void 0 === progressiveChunkSize ? 12800 : progressiveChunkSize;
		this.status = 10;
		this.fatalError = null;
		this.aborted = !1;
		this.pendingRootTasks = this.allPendingTasks = this.nextSegmentId = 0;
		this.completedPreambleSegments = this.completedRootSegment = null;
		this.byteSize = 0;
		this.abortableTasks = abortSet;
		this.pingedTasks = [];
		this.currentTask = null;
		this.clientRenderedBoundaries = [];
		this.completedBoundaries = [];
		this.partialBoundaries = [];
		this.postponedState = this.trackedPostpones = null;
		this.onError = void 0 === onError ? defaultErrorHandler : onError;
		this.onBrowserBailout = void 0 === onBrowserBailout ? noop : onBrowserBailout;
		this.onAllReady = void 0 === onAllReady ? noop : onAllReady;
		this.onShellReady = void 0 === onShellReady ? noop : onShellReady;
		this.onShellError = void 0 === onShellError ? noop : onShellError;
		this.onFatalError = void 0 === onFatalError ? noop : onFatalError;
		this.renderLifetimeController = null;
		this.formState = void 0 === formState ? null : formState;
	}
	function createRequest(children, resumableState, renderState, rootFormatContext, progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, formState) {
		resumableState = new RequestInstance(resumableState, renderState, rootFormatContext, progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, formState);
		renderState = createPendingSegment(resumableState, 0, null, rootFormatContext, !1, !1);
		renderState.parentFlushed = !0;
		children = createRenderTask(resumableState, null, children, -1, null, renderState, null, null, resumableState.abortableTasks, null, rootFormatContext, null, emptyTreeContext, null, null);
		pushComponentStack(children);
		resumableState.pingedTasks.push(children);
		return resumableState;
	}
	var currentRequest = null;
	function pingTask(request, task) {
		request.pingedTasks.push(task);
		1 === request.pingedTasks.length && (request.flushScheduled = null !== request.destination, performWork(request));
	}
	function createSuspenseBoundary(request, row, fallbackAbortableTasks, preamble, defer) {
		fallbackAbortableTasks = {
			status: 0,
			rootSegmentID: -1,
			parentFlushed: !1,
			pendingTasks: 0,
			row,
			completedSegments: [],
			byteSize: 0,
			defer,
			fallbackAbortableTasks,
			errorDigest: null,
			contentState: createHoistableState(),
			fallbackState: createHoistableState(),
			preamble,
			tracked: null
		};
		null !== row && (row.pendingTasks++, preamble = row.boundaries, null !== preamble && (request.allPendingTasks++, fallbackAbortableTasks.pendingTasks++, preamble.push(fallbackAbortableTasks)), request = row.inheritedHoistables, null !== request && hoistHoistables(fallbackAbortableTasks.contentState, request));
		return fallbackAbortableTasks;
	}
	function createRenderTask(request, thenableState, node, childIndex, blockedBoundary, blockedSegment, blockedPreamble, hoistableState, abortSet, keyPath, formatContext, context, treeContext, row, componentStack) {
		request.allPendingTasks++;
		null === blockedBoundary ? request.pendingRootTasks++ : blockedBoundary.pendingTasks++;
		null !== row && row.pendingTasks++;
		var task = {
			replay: null,
			node,
			childIndex,
			ping: {
				resolve: function() {
					return pingTask(request, task);
				},
				reject: function(error) {
					request.aborted ? task.abortSet.delete(task) && finishAbortedTask(task, request, error) : pingTask(request, task);
				}
			},
			blockedBoundary,
			blockedSegment,
			blockedPreamble,
			hoistableState,
			abortSet,
			keyPath,
			formatContext,
			context,
			treeContext,
			row,
			componentStack,
			thenableState
		};
		abortSet.add(task);
		return task;
	}
	function createReplayTask(request, thenableState, replay, node, childIndex, blockedBoundary, hoistableState, abortSet, keyPath, formatContext, context, treeContext, row, componentStack) {
		request.allPendingTasks++;
		null === blockedBoundary ? request.pendingRootTasks++ : blockedBoundary.pendingTasks++;
		null !== row && row.pendingTasks++;
		replay.pendingTasks++;
		var task = {
			replay,
			node,
			childIndex,
			ping: {
				resolve: function() {
					return pingTask(request, task);
				},
				reject: function(error) {
					request.aborted ? task.abortSet.delete(task) && finishAbortedTask(task, request, error) : pingTask(request, task);
				}
			},
			blockedBoundary,
			blockedSegment: null,
			blockedPreamble: null,
			hoistableState,
			abortSet,
			keyPath,
			formatContext,
			context,
			treeContext,
			row,
			componentStack,
			thenableState
		};
		abortSet.add(task);
		return task;
	}
	function createPendingSegment(request, index, boundary, parentFormatContext, lastPushedText, textEmbedded) {
		return {
			status: 0,
			parentFlushed: !1,
			id: -1,
			index,
			chunks: [],
			children: [],
			preambleChildren: [],
			parentFormatContext,
			boundary,
			lastPushedText,
			textEmbedded
		};
	}
	function pushComponentStack(task) {
		var node = task.node;
		if ("object" === typeof node && null !== node) switch (node.$$typeof) {
			case REACT_ELEMENT_TYPE: task.componentStack = {
				parent: task.componentStack,
				type: node.type
			};
		}
	}
	function replaceSuspenseComponentStackWithSuspenseFallbackStack(componentStack) {
		return null === componentStack ? null : {
			parent: componentStack.parent,
			type: "Suspense Fallback"
		};
	}
	function getThrownInfo(node$jscomp$0) {
		var errorInfo = {};
		node$jscomp$0 && Object.defineProperty(errorInfo, "componentStack", {
			configurable: !0,
			enumerable: !0,
			get: function() {
				try {
					var info = "", node = node$jscomp$0;
					do
						info += describeComponentStackByType(node.type), node = node.parent;
					while (node);
					var JSCompiler_inline_result = info;
				} catch (x) {
					JSCompiler_inline_result = "\nError generating stack: " + x.message + "\n" + x.stack;
				}
				Object.defineProperty(errorInfo, "componentStack", { value: JSCompiler_inline_result });
				return JSCompiler_inline_result;
			}
		});
		return errorInfo;
	}
	function logRecoverableError(request, error, errorInfo) {
		if (isRecoverableError(error)) return request = request.onBrowserBailout, request(error, errorInfo), "";
		request = request.onError;
		error = request(error, errorInfo);
		if (null == error || "string" === typeof error) return "" === error ? void 0 : error;
	}
	function fatalError(request, error) {
		var onShellError = request.onShellError, onFatalError = request.onFatalError;
		0 !== request.pendingRootTasks && onShellError(error);
		onFatalError(error);
		endRenderLifetime(request);
		null !== request.destination ? (request.status = 13, request.destination.destroy(error)) : (request.status = 12, request.aborted || (request.fatalError = error));
	}
	function finishSuspenseListRow(request, row) {
		unblockSuspenseListRow(request, row.next, row.hoistables);
	}
	function unblockSuspenseListRow(request, unblockedRow, inheritedHoistables) {
		for (; null !== unblockedRow;) {
			null !== inheritedHoistables && (hoistHoistables(unblockedRow.hoistables, inheritedHoistables), unblockedRow.inheritedHoistables = inheritedHoistables);
			var unblockedBoundaries = unblockedRow.boundaries;
			if (null !== unblockedBoundaries) {
				unblockedRow.boundaries = null;
				for (var i = 0; i < unblockedBoundaries.length; i++) {
					var unblockedBoundary = unblockedBoundaries[i];
					null !== inheritedHoistables && hoistHoistables(unblockedBoundary.contentState, inheritedHoistables);
					finishedTask(request, unblockedBoundary, null, null);
				}
			}
			unblockedRow.pendingTasks--;
			if (0 < unblockedRow.pendingTasks) break;
			inheritedHoistables = unblockedRow.hoistables;
			unblockedRow = unblockedRow.next;
		}
	}
	function tryToResolveTogetherRow(request, togetherRow) {
		var boundaries = togetherRow.boundaries;
		if (null !== boundaries && togetherRow.pendingTasks === boundaries.length) {
			for (var allCompleteAndInlinable = !0, i = 0; i < boundaries.length; i++) {
				var rowBoundary = boundaries[i];
				if (1 !== rowBoundary.pendingTasks || rowBoundary.parentFlushed || isEligibleForOutlining(request, rowBoundary)) {
					allCompleteAndInlinable = !1;
					break;
				}
			}
			allCompleteAndInlinable && unblockSuspenseListRow(request, togetherRow, togetherRow.hoistables);
		}
	}
	function createSuspenseListRow(previousRow) {
		var newRow = {
			pendingTasks: 1,
			boundaries: null,
			hoistables: createHoistableState(),
			inheritedHoistables: null,
			together: !1,
			next: null
		};
		null !== previousRow && 0 < previousRow.pendingTasks && (newRow.pendingTasks++, newRow.boundaries = [], previousRow.next = newRow);
		return newRow;
	}
	function renderSuspenseListRows(request, task, keyPath, rows, revealOrder) {
		var prevKeyPath = task.keyPath, prevTreeContext = task.treeContext, prevRow = task.row;
		task.keyPath = keyPath;
		keyPath = rows.length;
		var previousSuspenseListRow = null;
		if (null !== task.replay) {
			var resumeSlots = task.replay.slots;
			if (null !== resumeSlots && "object" === typeof resumeSlots) for (var n = 0; n < keyPath; n++) {
				var i = "backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder ? n : keyPath - 1 - n, node = rows[i];
				task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow);
				task.treeContext = pushTreeContext(prevTreeContext, keyPath, i);
				var resumeSegmentID = resumeSlots[i];
				"number" === typeof resumeSegmentID ? (resumeNode(request, task, resumeSegmentID, node, i), delete resumeSlots[i]) : renderNode(request, task, node, i);
				0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
			}
			else for (resumeSlots = 0; resumeSlots < keyPath; resumeSlots++) n = "backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder ? resumeSlots : keyPath - 1 - resumeSlots, i = rows[n], task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow), task.treeContext = pushTreeContext(prevTreeContext, keyPath, n), renderNode(request, task, i, n), 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
		} else if ("backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder) for (revealOrder = 0; revealOrder < keyPath; revealOrder++) resumeSlots = rows[revealOrder], task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow), task.treeContext = pushTreeContext(prevTreeContext, keyPath, revealOrder), renderNode(request, task, resumeSlots, revealOrder), 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
		else {
			resumeSlots = task.blockedSegment;
			n = resumeSlots.children.length;
			i = resumeSlots.chunks.length;
			for (node = 0; node < keyPath; node++) {
				resumeSegmentID = "unstable_legacy-backwards" === revealOrder ? keyPath - 1 - node : node;
				var node$39 = rows[resumeSegmentID];
				task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow);
				task.treeContext = pushTreeContext(prevTreeContext, keyPath, resumeSegmentID);
				var newSegment = createPendingSegment(request, i, null, task.formatContext, 0 === resumeSegmentID ? resumeSlots.lastPushedText : !0, !0);
				resumeSlots.children.splice(n, 0, newSegment);
				task.blockedSegment = newSegment;
				try {
					renderNode(request, task, node$39, resumeSegmentID), pushSegmentFinale(newSegment.chunks, request.renderState, newSegment.lastPushedText, newSegment.textEmbedded), newSegment.status = 1, 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
				} catch (thrownValue) {
					throw newSegment.status = request.aborted ? 3 : 4, thrownValue;
				}
			}
			task.blockedSegment = resumeSlots;
			resumeSlots.lastPushedText = !1;
		}
		null !== prevRow && null !== previousSuspenseListRow && 0 < previousSuspenseListRow.pendingTasks && (prevRow.pendingTasks++, previousSuspenseListRow.next = prevRow);
		task.treeContext = prevTreeContext;
		task.row = prevRow;
		task.keyPath = prevKeyPath;
	}
	function renderWithHooks(request, task, keyPath, Component, props, secondArg) {
		var prevThenableState = task.thenableState;
		task.thenableState = null;
		currentlyRenderingComponent = {};
		currentlyRenderingTask = task;
		currentlyRenderingRequest = request;
		currentlyRenderingKeyPath = keyPath;
		actionStateCounter = localIdCounter = 0;
		actionStateMatchingIndex = -1;
		thenableIndexCounter = 0;
		thenableState = prevThenableState;
		for (request = Component(props, secondArg); didScheduleRenderPhaseUpdate;) didScheduleRenderPhaseUpdate = !1, actionStateCounter = localIdCounter = 0, actionStateMatchingIndex = -1, thenableIndexCounter = 0, numberOfReRenders += 1, workInProgressHook = null, request = Component(props, secondArg);
		resetHooksState();
		return request;
	}
	function finishFunctionComponent(request, task, keyPath, children, hasId, actionStateCount, actionStateMatchingIndex) {
		var didEmitActionStateMarkers = !1;
		if (0 !== actionStateCount && null !== request.formState) {
			var segment = task.blockedSegment;
			if (null !== segment) {
				didEmitActionStateMarkers = !0;
				segment = segment.chunks;
				for (var i = 0; i < actionStateCount; i++) i === actionStateMatchingIndex ? segment.push("<!--F!-->") : segment.push("<!--F-->");
			}
		}
		actionStateCount = task.keyPath;
		task.keyPath = keyPath;
		hasId ? (keyPath = task.treeContext, task.treeContext = pushTreeContext(keyPath, 1, 0), renderNode(request, task, children, -1), task.treeContext = keyPath) : didEmitActionStateMarkers ? renderNode(request, task, children, -1) : renderNodeDestructive(request, task, children, -1);
		task.keyPath = actionStateCount;
	}
	function renderElement(request, task, keyPath, type, props, ref) {
		if ("function" === typeof type) if (type.prototype && type.prototype.isReactComponent) {
			var newProps = props;
			if ("ref" in props) {
				newProps = {};
				for (var propName in props) "ref" !== propName && (newProps[propName] = props[propName]);
			}
			var defaultProps = type.defaultProps;
			if (defaultProps) {
				newProps === props && (newProps = assign({}, newProps, props));
				for (var propName$44 in defaultProps) void 0 === newProps[propName$44] && (newProps[propName$44] = defaultProps[propName$44]);
			}
			var JSCompiler_inline_result = newProps;
			var context = emptyContextObject, contextType = type.contextType;
			"object" === typeof contextType && null !== contextType && (context = contextType._currentValue2);
			var JSCompiler_inline_result$jscomp$0 = new type(JSCompiler_inline_result, context);
			var initialState = void 0 !== JSCompiler_inline_result$jscomp$0.state ? JSCompiler_inline_result$jscomp$0.state : null;
			JSCompiler_inline_result$jscomp$0.updater = classComponentUpdater;
			JSCompiler_inline_result$jscomp$0.props = JSCompiler_inline_result;
			JSCompiler_inline_result$jscomp$0.state = initialState;
			var internalInstance = {
				queue: [],
				replace: !1
			};
			JSCompiler_inline_result$jscomp$0._reactInternals = internalInstance;
			var contextType$jscomp$0 = type.contextType;
			JSCompiler_inline_result$jscomp$0.context = "object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 ? contextType$jscomp$0._currentValue2 : emptyContextObject;
			var getDerivedStateFromProps = type.getDerivedStateFromProps;
			if ("function" === typeof getDerivedStateFromProps) {
				var partialState = getDerivedStateFromProps(JSCompiler_inline_result, initialState);
				JSCompiler_inline_result$jscomp$0.state = null === partialState || void 0 === partialState ? initialState : assign({}, initialState, partialState);
			}
			if ("function" !== typeof type.getDerivedStateFromProps && "function" !== typeof JSCompiler_inline_result$jscomp$0.getSnapshotBeforeUpdate && ("function" === typeof JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount || "function" === typeof JSCompiler_inline_result$jscomp$0.componentWillMount)) {
				var oldState = JSCompiler_inline_result$jscomp$0.state;
				"function" === typeof JSCompiler_inline_result$jscomp$0.componentWillMount && JSCompiler_inline_result$jscomp$0.componentWillMount();
				"function" === typeof JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount && JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount();
				oldState !== JSCompiler_inline_result$jscomp$0.state && classComponentUpdater.enqueueReplaceState(JSCompiler_inline_result$jscomp$0, JSCompiler_inline_result$jscomp$0.state, null);
				if (null !== internalInstance.queue && 0 < internalInstance.queue.length) {
					var oldQueue = internalInstance.queue, oldReplace = internalInstance.replace;
					internalInstance.queue = null;
					internalInstance.replace = !1;
					if (oldReplace && 1 === oldQueue.length) JSCompiler_inline_result$jscomp$0.state = oldQueue[0];
					else {
						for (var nextState = oldReplace ? oldQueue[0] : JSCompiler_inline_result$jscomp$0.state, dontMutate = !0, i = oldReplace ? 1 : 0; i < oldQueue.length; i++) {
							var partial = oldQueue[i], partialState$jscomp$0 = "function" === typeof partial ? partial.call(JSCompiler_inline_result$jscomp$0, nextState, JSCompiler_inline_result, void 0) : partial;
							null != partialState$jscomp$0 && (dontMutate ? (dontMutate = !1, nextState = assign({}, nextState, partialState$jscomp$0)) : assign(nextState, partialState$jscomp$0));
						}
						JSCompiler_inline_result$jscomp$0.state = nextState;
					}
				} else internalInstance.queue = null;
			}
			var nextChildren = JSCompiler_inline_result$jscomp$0.render();
			if (request.aborted) throw null;
			var prevKeyPath = task.keyPath;
			task.keyPath = keyPath;
			renderNodeDestructive(request, task, nextChildren, -1);
			task.keyPath = prevKeyPath;
		} else {
			var value = renderWithHooks(request, task, keyPath, type, props, void 0);
			if (request.aborted) throw null;
			finishFunctionComponent(request, task, keyPath, value, 0 !== localIdCounter, actionStateCounter, actionStateMatchingIndex);
		}
		else if ("string" === typeof type) {
			var segment = task.blockedSegment;
			if (null === segment) {
				var children = props.children, prevContext = task.formatContext, prevKeyPath$jscomp$0 = task.keyPath;
				task.formatContext = getChildFormatContext(prevContext, type, props);
				task.keyPath = keyPath;
				renderNode(request, task, children, -1);
				task.formatContext = prevContext;
				task.keyPath = prevKeyPath$jscomp$0;
			} else {
				var children$41 = pushStartInstance(segment.chunks, type, props, request.resumableState, request.renderState, task.blockedPreamble, task.hoistableState, task.formatContext, segment.lastPushedText);
				segment.lastPushedText = !1;
				var prevContext$42 = task.formatContext, prevKeyPath$43 = task.keyPath;
				task.keyPath = keyPath;
				if (3 === (task.formatContext = getChildFormatContext(prevContext$42, type, props)).insertionMode) {
					var preambleSegment = createPendingSegment(request, 0, null, task.formatContext, !1, !1);
					segment.preambleChildren.push(preambleSegment);
					task.blockedSegment = preambleSegment;
					try {
						renderNode(request, task, children$41, -1), pushSegmentFinale(preambleSegment.chunks, request.renderState, preambleSegment.lastPushedText, preambleSegment.textEmbedded), preambleSegment.status = 1;
					} finally {
						task.blockedSegment = segment;
					}
				} else renderNode(request, task, children$41, -1);
				task.formatContext = prevContext$42;
				task.keyPath = prevKeyPath$43;
				a: {
					var target = segment.chunks, resumableState = request.resumableState;
					switch (type) {
						case "title":
						case "style":
						case "script":
						case "area":
						case "base":
						case "br":
						case "col":
						case "embed":
						case "hr":
						case "img":
						case "input":
						case "keygen":
						case "link":
						case "meta":
						case "param":
						case "source":
						case "track":
						case "wbr": break a;
						case "body":
							if (1 >= prevContext$42.insertionMode) {
								resumableState.hasBody = !0;
								break a;
							}
							break;
						case "html":
							if (0 === prevContext$42.insertionMode) {
								resumableState.hasHtml = !0;
								break a;
							}
							break;
						case "head": if (1 >= prevContext$42.insertionMode) break a;
					}
					target.push(endChunkForTag(type));
				}
				segment.lastPushedText = !1;
			}
		} else {
			switch (type) {
				case REACT_LEGACY_HIDDEN_TYPE:
				case REACT_STRICT_MODE_TYPE:
				case REACT_PROFILER_TYPE:
				case REACT_FRAGMENT_TYPE:
					var prevKeyPath$jscomp$1 = task.keyPath;
					task.keyPath = keyPath;
					renderNodeDestructive(request, task, props.children, -1);
					task.keyPath = prevKeyPath$jscomp$1;
					return;
				case REACT_ACTIVITY_TYPE:
					var segment$jscomp$0 = task.blockedSegment;
					if (null === segment$jscomp$0) {
						if ("hidden" !== props.mode) {
							var prevKeyPath$jscomp$2 = task.keyPath;
							task.keyPath = keyPath;
							renderNode(request, task, props.children, -1);
							task.keyPath = prevKeyPath$jscomp$2;
						}
					} else if ("hidden" !== props.mode) {
						request.renderState.generateStaticMarkup || segment$jscomp$0.chunks.push("<!--&-->");
						segment$jscomp$0.lastPushedText = !1;
						var prevKeyPath$46 = task.keyPath;
						task.keyPath = keyPath;
						renderNode(request, task, props.children, -1);
						task.keyPath = prevKeyPath$46;
						request.renderState.generateStaticMarkup || segment$jscomp$0.chunks.push("<!--/&-->");
						segment$jscomp$0.lastPushedText = !1;
					}
					return;
				case REACT_SUSPENSE_LIST_TYPE:
					a: {
						var children$jscomp$0 = props.children, revealOrder = props.revealOrder;
						if ("independent" !== revealOrder && "together" !== revealOrder) {
							if (isArrayImpl(children$jscomp$0)) {
								renderSuspenseListRows(request, task, keyPath, children$jscomp$0, revealOrder);
								break a;
							}
							var iteratorFn = getIteratorFn(children$jscomp$0);
							if (iteratorFn) {
								var iterator = iteratorFn.call(children$jscomp$0);
								if (iterator) {
									var step = iterator.next();
									if (!step.done) {
										do
											step = iterator.next();
										while (!step.done);
										renderSuspenseListRows(request, task, keyPath, children$jscomp$0, revealOrder);
									}
									break a;
								}
							}
						}
						if ("together" === revealOrder) {
							var prevKeyPath$40 = task.keyPath, prevRow = task.row, newRow = task.row = createSuspenseListRow(null);
							newRow.boundaries = [];
							newRow.together = !0;
							task.keyPath = keyPath;
							renderNodeDestructive(request, task, children$jscomp$0, -1);
							0 === --newRow.pendingTasks && finishSuspenseListRow(request, newRow);
							task.keyPath = prevKeyPath$40;
							task.row = prevRow;
							null !== prevRow && 0 < newRow.pendingTasks && (prevRow.pendingTasks++, newRow.next = prevRow);
						} else {
							var prevKeyPath$jscomp$3 = task.keyPath;
							task.keyPath = keyPath;
							renderNodeDestructive(request, task, children$jscomp$0, -1);
							task.keyPath = prevKeyPath$jscomp$3;
						}
					}
					return;
				case REACT_VIEW_TRANSITION_TYPE:
					var prevContext$jscomp$0 = task.formatContext, prevKeyPath$jscomp$4 = task.keyPath;
					var resumableState$jscomp$0 = request.resumableState;
					if (null == props.name || "auto" === props.name) makeId(resumableState$jscomp$0, getTreeId(task.treeContext), 0);
					task.formatContext = prevContext$jscomp$0;
					task.keyPath = keyPath;
					if (null != props.name && "auto" !== props.name) renderNodeDestructive(request, task, props.children, -1);
					else {
						var prevTreeContext = task.treeContext;
						task.treeContext = pushTreeContext(prevTreeContext, 1, 0);
						renderNode(request, task, props.children, -1);
						task.treeContext = prevTreeContext;
					}
					task.formatContext = prevContext$jscomp$0;
					task.keyPath = prevKeyPath$jscomp$4;
					return;
				case REACT_SCOPE_TYPE: throw Error("ReactDOMServer does not yet support scope components.");
				case REACT_SUSPENSE_TYPE:
					a: if (null !== task.replay) {
						var prevKeyPath$26 = task.keyPath, prevContext$27 = task.formatContext, prevRow$28 = task.row;
						task.keyPath = keyPath;
						task.formatContext = getSuspenseContentFormatContext(request.resumableState, prevContext$27);
						task.row = null;
						var content$29 = props.children;
						try {
							renderNode(request, task, content$29, -1);
						} finally {
							task.keyPath = prevKeyPath$26, task.formatContext = prevContext$27, task.row = prevRow$28;
						}
					} else {
						var prevKeyPath$jscomp$5 = task.keyPath, prevContext$jscomp$1 = task.formatContext, prevRow$jscomp$0 = task.row, parentBoundary = task.blockedBoundary, parentPreamble = task.blockedPreamble, parentHoistableState = task.hoistableState, parentSegment = task.blockedSegment, fallback = props.fallback, content = props.children, fallbackAbortSet = /* @__PURE__ */ new Set(), newBoundary = createSuspenseBoundary(request, task.row, fallbackAbortSet, null, !1), boundarySegment = createPendingSegment(request, parentSegment.chunks.length, newBoundary, task.formatContext, !1, !1);
						parentSegment.children.push(boundarySegment);
						parentSegment.lastPushedText = !1;
						var contentRootSegment = createPendingSegment(request, 0, null, task.formatContext, !1, !1);
						contentRootSegment.parentFlushed = !0;
						var trackedPostpones = request.trackedPostpones;
						if (null !== trackedPostpones) {
							var suspenseComponentStack = task.componentStack, fallbackKeyPath = [
								keyPath[0],
								"Suspense Fallback",
								keyPath[2]
							];
							if (null !== trackedPostpones) {
								var fallbackReplayNode = [
									fallbackKeyPath[1],
									fallbackKeyPath[2],
									[],
									null
								];
								trackedPostpones.workingMap.set(fallbackKeyPath, fallbackReplayNode);
								newBoundary.tracked = {
									contentKeyPath: keyPath,
									fallbackNode: fallbackReplayNode
								};
							}
							task.blockedSegment = boundarySegment;
							task.blockedPreamble = null === newBoundary.preamble ? null : newBoundary.preamble.fallback;
							task.keyPath = fallbackKeyPath;
							task.formatContext = getSuspenseFallbackFormatContext(request.resumableState, prevContext$jscomp$1);
							task.componentStack = replaceSuspenseComponentStackWithSuspenseFallbackStack(suspenseComponentStack);
							try {
								renderNode(request, task, fallback, -1), pushSegmentFinale(boundarySegment.chunks, request.renderState, boundarySegment.lastPushedText, boundarySegment.textEmbedded), boundarySegment.status = 1;
							} catch (thrownValue) {
								throw boundarySegment.status = request.aborted ? 3 : 4, thrownValue;
							} finally {
								task.blockedSegment = parentSegment, task.blockedPreamble = parentPreamble, task.keyPath = prevKeyPath$jscomp$5, task.formatContext = prevContext$jscomp$1;
							}
							var suspendedPrimaryTask = createRenderTask(request, null, content, -1, newBoundary, contentRootSegment, null === newBoundary.preamble ? null : newBoundary.preamble.content, newBoundary.contentState, task.abortSet, keyPath, getSuspenseContentFormatContext(request.resumableState, task.formatContext), task.context, task.treeContext, null, suspenseComponentStack);
							pushComponentStack(suspendedPrimaryTask);
							request.pingedTasks.push(suspendedPrimaryTask);
						} else {
							task.blockedBoundary = newBoundary;
							task.blockedPreamble = null === newBoundary.preamble ? null : newBoundary.preamble.content;
							task.hoistableState = newBoundary.contentState;
							task.blockedSegment = contentRootSegment;
							task.keyPath = keyPath;
							task.formatContext = getSuspenseContentFormatContext(request.resumableState, prevContext$jscomp$1);
							task.row = null;
							try {
								if (renderNode(request, task, content, -1), pushSegmentFinale(contentRootSegment.chunks, request.renderState, contentRootSegment.lastPushedText, contentRootSegment.textEmbedded), contentRootSegment.status = 1, queueCompletedSegment(newBoundary, contentRootSegment), 0 === newBoundary.pendingTasks && 0 === newBoundary.status) {
									if (newBoundary.status = 1, !isEligibleForOutlining(request, newBoundary)) {
										null !== prevRow$jscomp$0 && 0 === --prevRow$jscomp$0.pendingTasks && finishSuspenseListRow(request, prevRow$jscomp$0);
										0 === request.pendingRootTasks && task.blockedPreamble && preparePreamble(request);
										break a;
									}
								} else null !== prevRow$jscomp$0 && prevRow$jscomp$0.together && tryToResolveTogetherRow(request, prevRow$jscomp$0);
							} catch (thrownValue$30) {
								newBoundary.status = 4;
								if (request.aborted) {
									contentRootSegment.status = 3;
									var error = request.fatalError;
								} else contentRootSegment.status = 4, error = thrownValue$30;
								var thrownInfo = getThrownInfo(task.componentStack);
								newBoundary.errorDigest = logRecoverableError(request, error, thrownInfo);
								untrackBoundary(request, newBoundary);
							} finally {
								task.blockedBoundary = parentBoundary, task.blockedPreamble = parentPreamble, task.hoistableState = parentHoistableState, task.blockedSegment = parentSegment, task.keyPath = prevKeyPath$jscomp$5, task.formatContext = prevContext$jscomp$1, task.row = prevRow$jscomp$0;
							}
							var suspendedFallbackTask = createRenderTask(request, null, fallback, -1, parentBoundary, boundarySegment, null === newBoundary.preamble ? null : newBoundary.preamble.fallback, newBoundary.fallbackState, fallbackAbortSet, [
								keyPath[0],
								"Suspense Fallback",
								keyPath[2]
							], getSuspenseFallbackFormatContext(request.resumableState, task.formatContext), task.context, task.treeContext, task.row, replaceSuspenseComponentStackWithSuspenseFallbackStack(task.componentStack));
							pushComponentStack(suspendedFallbackTask);
							request.pingedTasks.push(suspendedFallbackTask);
						}
					}
					return;
			}
			if ("object" === typeof type && null !== type) switch (type.$$typeof) {
				case REACT_FORWARD_REF_TYPE:
					if ("ref" in props) {
						var propsWithoutRef = {};
						for (var key in props) "ref" !== key && (propsWithoutRef[key] = props[key]);
					} else propsWithoutRef = props;
					finishFunctionComponent(request, task, keyPath, renderWithHooks(request, task, keyPath, type.render, propsWithoutRef, ref), 0 !== localIdCounter, actionStateCounter, actionStateMatchingIndex);
					return;
				case REACT_MEMO_TYPE:
					renderElement(request, task, keyPath, type.type, props, ref);
					return;
				case REACT_CONTEXT_TYPE:
					var children$jscomp$2 = props.children, prevKeyPath$jscomp$6 = task.keyPath, nextValue = props.value;
					var prevValue = type._currentValue2;
					type._currentValue2 = nextValue;
					var prevNode = currentActiveSnapshot, newNode = {
						parent: prevNode,
						depth: null === prevNode ? 0 : prevNode.depth + 1,
						context: type,
						parentValue: prevValue,
						value: nextValue
					};
					currentActiveSnapshot = newNode;
					task.context = newNode;
					task.keyPath = keyPath;
					renderNodeDestructive(request, task, children$jscomp$2, -1);
					var prevSnapshot = currentActiveSnapshot;
					if (null === prevSnapshot) throw Error("Tried to pop a Context at the root of the app. This is a bug in React.");
					prevSnapshot.context._currentValue2 = prevSnapshot.parentValue;
					task.context = currentActiveSnapshot = prevSnapshot.parent;
					task.keyPath = prevKeyPath$jscomp$6;
					return;
				case REACT_CONSUMER_TYPE:
					var newChildren = (0, props.children)(type._context._currentValue2), prevKeyPath$jscomp$7 = task.keyPath;
					task.keyPath = keyPath;
					renderNodeDestructive(request, task, newChildren, -1);
					task.keyPath = prevKeyPath$jscomp$7;
					return;
				case REACT_LAZY_TYPE:
					var Component = (0, type._init)(type._payload);
					if (request.aborted) throw null;
					renderElement(request, task, keyPath, Component, props, ref);
					return;
			}
			throw Error("Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: " + ((null == type ? type : typeof type) + "."));
		}
	}
	function resumeNode(request, task, segmentId, node, childIndex) {
		var prevReplay = task.replay, blockedBoundary = task.blockedBoundary, resumedSegment = createPendingSegment(request, 0, null, task.formatContext, !1, !1);
		resumedSegment.id = segmentId;
		resumedSegment.parentFlushed = !0;
		try {
			task.replay = null, task.blockedSegment = resumedSegment, renderNode(request, task, node, childIndex), resumedSegment.status = 1, null === blockedBoundary ? request.completedRootSegment = resumedSegment : (queueCompletedSegment(blockedBoundary, resumedSegment), blockedBoundary.parentFlushed && request.partialBoundaries.push(blockedBoundary));
		} finally {
			task.replay = prevReplay, task.blockedSegment = null;
		}
	}
	function renderNodeDestructive(request, task, node, childIndex) {
		null !== task.replay && "number" === typeof task.replay.slots ? resumeNode(request, task, task.replay.slots, node, childIndex) : (task.node = node, task.childIndex = childIndex, node = task.componentStack, pushComponentStack(task), retryNode(request, task), task.componentStack = node);
	}
	function retryNode(request, task) {
		var node = task.node, childIndex = task.childIndex;
		if (null !== node) {
			if ("object" === typeof node) {
				switch (node.$$typeof) {
					case REACT_ELEMENT_TYPE:
						var type = node.type, key = node.key, props = node.props;
						node = props.ref;
						var ref = void 0 !== node ? node : null, name = getComponentNameFromType(type), keyOrIndex = null == key || key === REACT_OPTIMISTIC_KEY ? -1 === childIndex ? 0 : childIndex : key;
						key = [
							task.keyPath,
							name,
							keyOrIndex
						];
						if (null !== task.replay) a: {
							var replay = task.replay;
							childIndex = replay.nodes;
							for (node = 0; node < childIndex.length; node++) {
								var node$jscomp$0 = childIndex[node];
								if (keyOrIndex === node$jscomp$0[1]) {
									if (4 === node$jscomp$0.length) {
										if (null !== name && name !== node$jscomp$0[0]) throw Error("Expected the resume to render <" + node$jscomp$0[0] + "> in this slot but instead it rendered <" + name + ">. The tree doesn't match so React will fallback to client rendering.");
										var childNodes = node$jscomp$0[2], childSlots = node$jscomp$0[3], currentNode = task.node;
										task.replay = {
											nodes: childNodes,
											slots: childSlots,
											pendingTasks: 1
										};
										try {
											renderElement(request, task, key, type, props, ref);
											if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length) throw Error("Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering.");
											task.replay.pendingTasks--;
										} catch (x) {
											if ("object" === typeof x && null !== x && (x === SuspenseException || "function" === typeof x.then || "Maximum call stack size exceeded" === x.message)) throw task.node === currentNode ? task.replay = replay : childIndex.splice(node, 1), x;
											task.replay.pendingTasks--;
											key = getThrownInfo(task.componentStack);
											currentNode = request;
											props = task.blockedBoundary;
											request = request.aborted ? request.fatalError : x;
											key = logRecoverableError(currentNode, request, key);
											abortRemainingReplayNodes(currentNode, props, childNodes, childSlots, request, key);
										}
										task.replay = replay;
									} else {
										if (type !== REACT_SUSPENSE_TYPE) throw Error("Expected the resume to render <Suspense> in this slot but instead it rendered <" + (getComponentNameFromType(type) || "Unknown") + ">. The tree doesn't match so React will fallback to client rendering.");
										b: {
											replay = node$jscomp$0[5];
											type = node$jscomp$0[2];
											ref = node$jscomp$0[3];
											name = null === node$jscomp$0[4] ? [] : node$jscomp$0[4][2];
											node$jscomp$0 = null === node$jscomp$0[4] ? null : node$jscomp$0[4][3];
											keyOrIndex = task.keyPath;
											var prevContext = task.formatContext, prevRow = task.row, previousReplaySet = task.replay, parentBoundary = task.blockedBoundary, parentHoistableState = task.hoistableState, content = props.children;
											props = props.fallback;
											var fallbackAbortSet = /* @__PURE__ */ new Set(), resumedBoundary = createSuspenseBoundary(request, task.row, fallbackAbortSet, null, !1);
											resumedBoundary.parentFlushed = !0;
											resumedBoundary.rootSegmentID = replay;
											task.blockedBoundary = resumedBoundary;
											task.hoistableState = resumedBoundary.contentState;
											task.keyPath = key;
											task.formatContext = getSuspenseContentFormatContext(request.resumableState, prevContext);
											task.row = null;
											task.replay = {
												nodes: type,
												slots: ref,
												pendingTasks: 1
											};
											try {
												renderNode(request, task, content, -1);
												if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length) throw Error("Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering.");
												task.replay.pendingTasks--;
												if (0 === resumedBoundary.pendingTasks && 0 === resumedBoundary.status) {
													resumedBoundary.status = 1;
													request.completedBoundaries.push(resumedBoundary);
													break b;
												}
											} catch (thrownValue) {
												resumedBoundary.status = 4, childNodes = request.aborted ? request.fatalError : thrownValue, childSlots = getThrownInfo(task.componentStack), currentNode = logRecoverableError(request, childNodes, childSlots), resumedBoundary.errorDigest = currentNode, task.replay.pendingTasks--, request.clientRenderedBoundaries.push(resumedBoundary);
											} finally {
												task.blockedBoundary = parentBoundary, task.hoistableState = parentHoistableState, task.replay = previousReplaySet, task.keyPath = keyOrIndex, task.formatContext = prevContext, task.row = prevRow;
											}
											childNodes = createReplayTask(request, null, {
												nodes: name,
												slots: node$jscomp$0,
												pendingTasks: 0
											}, props, -1, parentBoundary, resumedBoundary.fallbackState, fallbackAbortSet, [
												key[0],
												"Suspense Fallback",
												key[2]
											], getSuspenseFallbackFormatContext(request.resumableState, task.formatContext), task.context, task.treeContext, task.row, replaceSuspenseComponentStackWithSuspenseFallbackStack(task.componentStack));
											pushComponentStack(childNodes);
											request.pingedTasks.push(childNodes);
										}
									}
									childIndex.splice(node, 1);
									break a;
								}
							}
						}
						else renderElement(request, task, key, type, props, ref);
						return;
					case REACT_PORTAL_TYPE: throw Error("Portals are not currently supported by the server renderer. Render them conditionally so that they only appear on the client render.");
					case REACT_LAZY_TYPE:
						childNodes = node._init;
						node = childNodes(node._payload);
						if (request.aborted) throw null;
						renderNodeDestructive(request, task, node, childIndex);
						return;
				}
				if (isArrayImpl(node)) {
					renderChildrenArray(request, task, node, childIndex);
					return;
				}
				if (childNodes = getIteratorFn(node)) {
					if (childNodes = childNodes.call(node)) {
						node = childNodes.next();
						if (!node.done) {
							childSlots = [];
							do
								childSlots.push(node.value), node = childNodes.next();
							while (!node.done);
							renderChildrenArray(request, task, childSlots, childIndex);
						}
						return;
					}
				}
				if ("function" === typeof node.then) return task.thenableState = null, renderNodeDestructive(request, task, unwrapThenable(node), childIndex);
				if (node.$$typeof === REACT_CONTEXT_TYPE) return renderNodeDestructive(request, task, node._currentValue2, childIndex);
				childIndex = Object.prototype.toString.call(node);
				throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === childIndex ? "object with keys {" + Object.keys(node).join(", ") + "}" : childIndex) + "). If you meant to render a collection of children, use an array instead.");
			}
			if ("string" === typeof node) childIndex = task.blockedSegment, null !== childIndex && (childIndex.lastPushedText = pushTextInstance(childIndex.chunks, node, request.renderState, childIndex.lastPushedText));
			else if ("number" === typeof node || "bigint" === typeof node) childIndex = task.blockedSegment, null !== childIndex && (childIndex.lastPushedText = pushTextInstance(childIndex.chunks, "" + node, request.renderState, childIndex.lastPushedText));
		}
	}
	function renderChildrenArray(request, task, children, childIndex) {
		var prevKeyPath = task.keyPath;
		if (-1 !== childIndex && (task.keyPath = [
			task.keyPath,
			"Fragment",
			childIndex
		], null !== task.replay)) {
			for (var replay = task.replay, replayNodes = replay.nodes, j = 0; j < replayNodes.length; j++) {
				var node = replayNodes[j];
				if (node[1] === childIndex) {
					childIndex = node[2];
					node = node[3];
					task.replay = {
						nodes: childIndex,
						slots: node,
						pendingTasks: 1
					};
					try {
						renderChildrenArray(request, task, children, -1);
						if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length) throw Error("Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering.");
						task.replay.pendingTasks--;
					} catch (x) {
						if ("object" === typeof x && null !== x && (x === SuspenseException || "function" === typeof x.then)) throw x;
						task.replay.pendingTasks--;
						var thrownInfo = getThrownInfo(task.componentStack);
						children = request;
						var boundary = task.blockedBoundary;
						request = request.aborted ? request.fatalError : x;
						thrownInfo = logRecoverableError(children, request, thrownInfo);
						abortRemainingReplayNodes(children, boundary, childIndex, node, request, thrownInfo);
					}
					task.replay = replay;
					replayNodes.splice(j, 1);
					break;
				}
			}
			task.keyPath = prevKeyPath;
			return;
		}
		replay = task.treeContext;
		replayNodes = children.length;
		if (null !== task.replay && (j = task.replay.slots, null !== j && "object" === typeof j)) {
			for (childIndex = 0; childIndex < replayNodes; childIndex++) node = children[childIndex], task.treeContext = pushTreeContext(replay, replayNodes, childIndex), boundary = j[childIndex], "number" === typeof boundary ? (resumeNode(request, task, boundary, node, childIndex), delete j[childIndex]) : renderNode(request, task, node, childIndex);
			task.treeContext = replay;
			task.keyPath = prevKeyPath;
			return;
		}
		for (j = 0; j < replayNodes; j++) childIndex = children[j], task.treeContext = pushTreeContext(replay, replayNodes, j), renderNode(request, task, childIndex, j);
		task.treeContext = replay;
		task.keyPath = prevKeyPath;
	}
	function trackPostponedBoundary(request, trackedPostpones, boundary) {
		boundary.status = 5;
		boundary.rootSegmentID = request.nextSegmentId++;
		var tracked = boundary.tracked;
		if (null === tracked) throw Error("It should not be possible to postpone at the root. This is a bug in React.");
		request = tracked.contentKeyPath;
		if (null === request) throw Error("It should not be possible to postpone at the root. This is a bug in React.");
		tracked = tracked.fallbackNode;
		var children = [], boundaryNode = trackedPostpones.workingMap.get(request);
		if (void 0 === boundaryNode) return boundary = [
			request[1],
			request[2],
			children,
			null,
			tracked,
			boundary.rootSegmentID
		], trackedPostpones.workingMap.set(request, boundary), addToReplayParent(boundary, request[0], trackedPostpones), boundary;
		boundaryNode[4] = tracked;
		boundaryNode[5] = boundary.rootSegmentID;
		return boundaryNode;
	}
	function trackPostpone(request, trackedPostpones, task, segment) {
		segment.status = 5;
		var keyPath = task.keyPath, boundary = task.blockedBoundary;
		if (null === boundary) segment.id = request.nextSegmentId++, trackedPostpones.rootSlots = segment.id, null !== request.completedRootSegment && (request.completedRootSegment.status = 5);
		else {
			if (null !== boundary && 0 === boundary.status) {
				var boundaryNode = trackPostponedBoundary(request, trackedPostpones, boundary);
				if (null !== boundary.tracked && boundary.tracked.contentKeyPath === keyPath && -1 === task.childIndex) {
					-1 === segment.id && (segment.id = segment.parentFlushed ? boundary.rootSegmentID : request.nextSegmentId++);
					boundaryNode[3] = segment.id;
					return;
				}
			}
			-1 === segment.id && (segment.id = segment.parentFlushed && null !== boundary ? boundary.rootSegmentID : request.nextSegmentId++);
			if (-1 === task.childIndex) null === keyPath ? trackedPostpones.rootSlots = segment.id : (task = trackedPostpones.workingMap.get(keyPath), void 0 === task ? (task = [
				keyPath[1],
				keyPath[2],
				[],
				segment.id
			], addToReplayParent(task, keyPath[0], trackedPostpones)) : task[3] = segment.id);
			else {
				if (null === keyPath) {
					if (request = trackedPostpones.rootSlots, null === request) request = trackedPostpones.rootSlots = {};
					else if ("number" === typeof request) throw Error("It should not be possible to postpone both at the root of an element as well as a slot below. This is a bug in React.");
				} else if (boundary = trackedPostpones.workingMap, boundaryNode = boundary.get(keyPath), void 0 === boundaryNode) request = {}, boundaryNode = [
					keyPath[1],
					keyPath[2],
					[],
					request
				], boundary.set(keyPath, boundaryNode), addToReplayParent(boundaryNode, keyPath[0], trackedPostpones);
				else if (request = boundaryNode[3], null === request) request = boundaryNode[3] = {};
				else if ("number" === typeof request) throw Error("It should not be possible to postpone both at the root of an element as well as a slot below. This is a bug in React.");
				request[task.childIndex] = segment.id;
			}
		}
	}
	function untrackBoundary(request, boundary) {
		request = request.trackedPostpones;
		null !== request && (boundary = boundary.tracked, null !== boundary && (boundary = boundary.contentKeyPath, null !== boundary && (request = request.workingMap.get(boundary), void 0 !== request && (request.length = 4, request[2] = [], request[3] = null))));
	}
	function spawnNewSuspendedReplayTask(request, task, thenableState) {
		return createReplayTask(request, thenableState, task.replay, task.node, task.childIndex, task.blockedBoundary, task.hoistableState, task.abortSet, task.keyPath, task.formatContext, task.context, task.treeContext, task.row, task.componentStack);
	}
	function spawnNewSuspendedRenderTask(request, task, thenableState) {
		var segment = task.blockedSegment, newSegment = createPendingSegment(request, segment.chunks.length, null, task.formatContext, segment.lastPushedText, !0);
		segment.children.push(newSegment);
		segment.lastPushedText = !1;
		return createRenderTask(request, thenableState, task.node, task.childIndex, task.blockedBoundary, newSegment, task.blockedPreamble, task.hoistableState, task.abortSet, task.keyPath, task.formatContext, task.context, task.treeContext, task.row, task.componentStack);
	}
	function renderNode(request, task, node, childIndex) {
		var previousFormatContext = task.formatContext, previousContext = task.context, previousKeyPath = task.keyPath, previousTreeContext = task.treeContext, previousComponentStack = task.componentStack, segment = task.blockedSegment;
		if (null === segment) {
			segment = task.replay;
			try {
				return renderNodeDestructive(request, task, node, childIndex);
			} catch (thrownValue) {
				if (resetHooksState(), node = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue, !request.aborted && "object" === typeof node && null !== node) {
					if ("function" === typeof node.then) {
						childIndex = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
						request = spawnNewSuspendedReplayTask(request, task, childIndex).ping;
						node.then(request.resolve, request.reject);
						task.formatContext = previousFormatContext;
						task.context = previousContext;
						task.keyPath = previousKeyPath;
						task.treeContext = previousTreeContext;
						task.componentStack = previousComponentStack;
						task.replay = segment;
						switchContext(previousContext);
						return;
					}
					if ("Maximum call stack size exceeded" === node.message) {
						node = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
						node = spawnNewSuspendedReplayTask(request, task, node);
						request.pingedTasks.push(node);
						task.formatContext = previousFormatContext;
						task.context = previousContext;
						task.keyPath = previousKeyPath;
						task.treeContext = previousTreeContext;
						task.componentStack = previousComponentStack;
						task.replay = segment;
						switchContext(previousContext);
						return;
					}
				}
			}
		} else {
			var childrenLength = segment.children.length, chunkLength = segment.chunks.length;
			try {
				return renderNodeDestructive(request, task, node, childIndex);
			} catch (thrownValue$63) {
				if (resetHooksState(), segment.children.length = childrenLength, segment.chunks.length = chunkLength, node = thrownValue$63 === SuspenseException ? getSuspendedThenable() : thrownValue$63, !request.aborted && "object" === typeof node && null !== node) {
					if ("function" === typeof node.then) {
						segment = node;
						node = thrownValue$63 === SuspenseException ? getThenableStateAfterSuspending() : null;
						request = spawnNewSuspendedRenderTask(request, task, node).ping;
						segment.then(request.resolve, request.reject);
						task.formatContext = previousFormatContext;
						task.context = previousContext;
						task.keyPath = previousKeyPath;
						task.treeContext = previousTreeContext;
						task.componentStack = previousComponentStack;
						switchContext(previousContext);
						return;
					}
					if ("Maximum call stack size exceeded" === node.message) {
						segment = thrownValue$63 === SuspenseException ? getThenableStateAfterSuspending() : null;
						segment = spawnNewSuspendedRenderTask(request, task, segment);
						request.pingedTasks.push(segment);
						task.formatContext = previousFormatContext;
						task.context = previousContext;
						task.keyPath = previousKeyPath;
						task.treeContext = previousTreeContext;
						task.componentStack = previousComponentStack;
						switchContext(previousContext);
						return;
					}
				}
			}
		}
		task.formatContext = previousFormatContext;
		task.context = previousContext;
		task.keyPath = previousKeyPath;
		task.treeContext = previousTreeContext;
		switchContext(previousContext);
		throw node;
	}
	function abortTaskSoft(task) {
		var boundary = task.blockedBoundary, segment = task.blockedSegment;
		null !== segment && (segment.status = 3, finishedTask(this, boundary, task.row, segment));
	}
	function abortRemainingReplayNodes(request$jscomp$0, boundary, nodes, slots, error, errorDigest$jscomp$0) {
		for (var i = 0; i < nodes.length; i++) {
			var node = nodes[i];
			if (4 === node.length) abortRemainingReplayNodes(request$jscomp$0, boundary, node[2], node[3], error, errorDigest$jscomp$0);
			else {
				node = node[5];
				var request = request$jscomp$0, errorDigest = errorDigest$jscomp$0, resumedBoundary = createSuspenseBoundary(request, null, /* @__PURE__ */ new Set(), null, !1);
				resumedBoundary.parentFlushed = !0;
				resumedBoundary.rootSegmentID = node;
				resumedBoundary.status = 4;
				resumedBoundary.errorDigest = errorDigest;
				resumedBoundary.parentFlushed && request.clientRenderedBoundaries.push(resumedBoundary);
			}
		}
		nodes.length = 0;
		if (null !== slots) {
			if (null === boundary) throw Error("We should not have any resumable nodes in the shell. This is a bug in React.");
			4 !== boundary.status && (boundary.status = 4, boundary.errorDigest = errorDigest$jscomp$0, boundary.parentFlushed && request$jscomp$0.clientRenderedBoundaries.push(boundary));
			if ("object" === typeof slots) for (var index in slots) delete slots[index];
		}
	}
	function abortTask(task, request) {
		if (task !== request.currentTask) {
			var boundary = task.blockedBoundary;
			task = task.blockedSegment;
			null !== task && (task.status = 3);
			null !== boundary && boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
				return abortTask(fallbackTask, request);
			});
		}
	}
	function finishAbortedTask(task, request, error) {
		if (task !== request.currentTask) {
			var boundary = task.blockedBoundary, segment = task.blockedSegment;
			if (null === segment || 3 === segment.status) {
				var errorInfo = getThrownInfo(task.componentStack), isRecoverableReason = isRecoverableError(error);
				if (null === boundary) {
					boundary = task.replay;
					if (null === boundary) {
						isRecoverableReason || null === request.trackedPostpones || null === segment ? isRecoverableReason ? (task = cloneRecoverableErrorAsFatal(error), logRecoverableError(request, task, errorInfo), 12 !== request.status && 13 !== request.status && fatalError(request, task)) : (logRecoverableError(request, error, errorInfo), 12 !== request.status && 13 !== request.status && fatalError(request, error)) : (boundary = request.trackedPostpones, logRecoverableError(request, error, errorInfo), trackPostpone(request, boundary, task, segment), finishedTask(request, null, task.row, segment));
						return;
					}
					12 !== request.status && 13 !== request.status && (boundary.pendingTasks--, 0 === boundary.pendingTasks && 0 < boundary.nodes.length && (errorInfo = logRecoverableError(request, error, errorInfo), abortRemainingReplayNodes(request, null, boundary.nodes, boundary.slots, error, errorInfo)), request.pendingRootTasks--, 0 === request.pendingRootTasks && completeShell(request));
				} else {
					var trackedPostpones$64 = request.trackedPostpones;
					if (4 !== boundary.status) {
						if (!isRecoverableReason && null !== trackedPostpones$64 && null !== segment) return logRecoverableError(request, error, errorInfo), trackPostpone(request, trackedPostpones$64, task, segment), boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
							return finishAbortedTask(fallbackTask, request, error);
						}), boundary.fallbackAbortableTasks.clear(), finishedTask(request, boundary, task.row, segment);
						boundary.status = 4;
						errorInfo = logRecoverableError(request, error, errorInfo);
						boundary.errorDigest = errorInfo;
						untrackBoundary(request, boundary);
						boundary.parentFlushed && request.clientRenderedBoundaries.push(boundary);
					}
					boundary.pendingTasks--;
					errorInfo = boundary.row;
					null !== errorInfo && 0 === --errorInfo.pendingTasks && finishSuspenseListRow(request, errorInfo);
					boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
						return finishAbortedTask(fallbackTask, request, error);
					});
					boundary.fallbackAbortableTasks.clear();
				}
				task = task.row;
				null !== task && 0 === --task.pendingTasks && finishSuspenseListRow(request, task);
				request.allPendingTasks--;
				0 === request.allPendingTasks && completeAll(request);
			}
		}
	}
	function safelyEmitEarlyPreloads(request, shellComplete) {
		try {
			var renderState = request.renderState, onHeaders = renderState.onHeaders;
			if (onHeaders) {
				var headers = renderState.headers;
				if (headers) {
					renderState.headers = null;
					var linkHeader = headers.preconnects;
					headers.fontPreloads && (linkHeader && (linkHeader += ", "), linkHeader += headers.fontPreloads);
					headers.highImagePreloads && (linkHeader && (linkHeader += ", "), linkHeader += headers.highImagePreloads);
					if (!shellComplete) {
						var queueIter = renderState.styles.values(), queueStep = queueIter.next();
						b: for (; 0 < headers.remainingCapacity && !queueStep.done; queueStep = queueIter.next()) for (var sheetIter = queueStep.value.sheets.values(), sheetStep = sheetIter.next(); 0 < headers.remainingCapacity && !sheetStep.done; sheetStep = sheetIter.next()) {
							var sheet = sheetStep.value, props = sheet.props, key = props.href, props$jscomp$0 = sheet.props, header = getPreloadAsHeader(props$jscomp$0.href, "style", {
								crossOrigin: props$jscomp$0.crossOrigin,
								integrity: props$jscomp$0.integrity,
								nonce: props$jscomp$0.nonce,
								type: props$jscomp$0.type,
								fetchPriority: props$jscomp$0.fetchPriority,
								referrerPolicy: props$jscomp$0.referrerPolicy,
								media: props$jscomp$0.media
							});
							if (0 <= (headers.remainingCapacity -= header.length + 2)) renderState.resets.style[key] = PRELOAD_NO_CREDS, linkHeader && (linkHeader += ", "), linkHeader += header, renderState.resets.style[key] = "string" === typeof props.crossOrigin || "string" === typeof props.integrity ? [props.crossOrigin, props.integrity] : PRELOAD_NO_CREDS;
							else break b;
						}
					}
					linkHeader ? onHeaders({ Link: linkHeader }) : onHeaders({});
				}
			}
		} catch (error) {
			logRecoverableError(request, error, {});
		}
	}
	function completeShell(request) {
		null === request.trackedPostpones && safelyEmitEarlyPreloads(request, !0);
		null === request.trackedPostpones && preparePreamble(request);
		request = request.onShellReady;
		request();
	}
	function completeAll(request) {
		safelyEmitEarlyPreloads(request, null === request.trackedPostpones ? !0 : null === request.completedRootSegment || 5 !== request.completedRootSegment.status);
		preparePreamble(request);
		request = request.onAllReady;
		request();
	}
	function queueCompletedSegment(boundary, segment) {
		if (0 === segment.chunks.length && 1 === segment.children.length && null === segment.children[0].boundary && -1 === segment.children[0].id) {
			var childSegment = segment.children[0];
			childSegment.id = segment.id;
			childSegment.parentFlushed = !0;
			1 !== childSegment.status && 3 !== childSegment.status && 4 !== childSegment.status || queueCompletedSegment(boundary, childSegment);
		} else boundary.completedSegments.push(segment);
	}
	function finishedTask(request, boundary, row, segment) {
		null !== row && (0 === --row.pendingTasks ? finishSuspenseListRow(request, row) : row.together && tryToResolveTogetherRow(request, row));
		request.allPendingTasks--;
		if (null === boundary) {
			if (null !== segment && segment.parentFlushed) {
				if (null !== request.completedRootSegment) throw Error("There can only be one root segment. This is a bug in React.");
				request.completedRootSegment = segment;
			}
			request.pendingRootTasks--;
			0 === request.pendingRootTasks && completeShell(request);
		} else if (boundary.pendingTasks--, 4 !== boundary.status) if (0 === boundary.pendingTasks) {
			if (0 === boundary.status && (boundary.status = 1), null !== segment && segment.parentFlushed && (1 === segment.status || 3 === segment.status) && queueCompletedSegment(boundary, segment), boundary.parentFlushed && request.completedBoundaries.push(boundary), 1 === boundary.status) row = boundary.row, null !== row && hoistHoistables(row.hoistables, boundary.contentState), isEligibleForOutlining(request, boundary) || (request.allPendingTasks++, boundary.fallbackAbortableTasks.forEach(abortTaskSoft, request), boundary.fallbackAbortableTasks.clear(), null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row), request.allPendingTasks--), 0 === request.pendingRootTasks && null === request.trackedPostpones && null !== boundary.preamble && preparePreamble(request);
			else if (5 === boundary.status && (boundary = boundary.row, null !== boundary)) {
				if (null !== request.trackedPostpones) {
					row = request.trackedPostpones;
					var postponedRow = boundary.next;
					if (null !== postponedRow && (segment = postponedRow.boundaries, null !== segment)) for (postponedRow.boundaries = null, postponedRow = 0; postponedRow < segment.length; postponedRow++) {
						var postponedBoundary = segment[postponedRow];
						trackPostponedBoundary(request, row, postponedBoundary);
						finishedTask(request, postponedBoundary, null, null);
					}
				}
				request.allPendingTasks++;
				0 === --boundary.pendingTasks && finishSuspenseListRow(request, boundary);
				request.allPendingTasks--;
			}
		} else null === segment || !segment.parentFlushed || 1 !== segment.status && 3 !== segment.status || (queueCompletedSegment(boundary, segment), 1 === boundary.completedSegments.length && boundary.parentFlushed && request.partialBoundaries.push(boundary)), boundary = boundary.row, null !== boundary && boundary.together && tryToResolveTogetherRow(request, boundary);
		0 === request.allPendingTasks && completeAll(request);
	}
	function performWork(request$jscomp$1) {
		if (!(request$jscomp$1.aborted || 11 < request$jscomp$1.status)) {
			var prevContext = currentActiveSnapshot, prevDispatcher = ReactSharedInternals.H;
			ReactSharedInternals.H = HooksDispatcher;
			var prevAsyncDispatcher = ReactSharedInternals.A;
			ReactSharedInternals.A = DefaultAsyncDispatcher;
			var prevRequest = currentRequest;
			currentRequest = request$jscomp$1;
			var prevResumableState = currentResumableState;
			currentResumableState = request$jscomp$1.resumableState;
			try {
				var pingedTasks = request$jscomp$1.pingedTasks, i = 0;
				for (; i < pingedTasks.length; i++) {
					var task = pingedTasks[i], request = request$jscomp$1, segment = task.blockedSegment;
					if (null === segment) {
						a: if (0 !== task.replay.pendingTasks) {
							var prevTask = request.currentTask;
							request.currentTask = task;
							switchContext(task.context);
							var startNode = task.node;
							try {
								"number" === typeof task.replay.slots ? resumeNode(request, task, task.replay.slots, task.node, task.childIndex) : retryNode(request, task);
								if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length) throw Error("Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering.");
								task.replay.pendingTasks--;
								task.abortSet.delete(task);
								finishedTask(request, task.blockedBoundary, task.row, null);
							} catch (thrownValue) {
								resetHooksState();
								var x = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue;
								if (request.aborted) {
									thrownValue === SuspenseException && (task.thenableState = getThenableStateAfterSuspending());
									request.currentTask = prevTask;
									var request$jscomp$0 = request;
									abortTask(task, request$jscomp$0);
									task.abortSet.delete(task);
									finishAbortedTask(task, request$jscomp$0, request$jscomp$0.fatalError);
								} else {
									if ("object" === typeof x && null !== x) {
										if ("function" === typeof x.then) {
											var ping = task.ping;
											x.then(ping.resolve, ping.reject);
											task.thenableState = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
											break a;
										}
										if ("Maximum call stack size exceeded" === x.message && task.node !== startNode) {
											task.thenableState = null;
											request.pingedTasks.push(task);
											break a;
										}
									}
									task.replay.pendingTasks--;
									task.abortSet.delete(task);
									var errorInfo = getThrownInfo(task.componentStack);
									request$jscomp$0 = request;
									var boundary = task.blockedBoundary, error$jscomp$0 = request.aborted ? request.fatalError : x, replayNodes = task.replay.nodes, resumeSlots = task.replay.slots, errorDigest = logRecoverableError(request$jscomp$0, error$jscomp$0, errorInfo);
									abortRemainingReplayNodes(request$jscomp$0, boundary, replayNodes, resumeSlots, error$jscomp$0, errorDigest);
									request.pendingRootTasks--;
									0 === request.pendingRootTasks && completeShell(request);
									request.allPendingTasks--;
									0 === request.allPendingTasks && completeAll(request);
								}
							} finally {
								request.currentTask = prevTask;
							}
						}
					} else a: if (request$jscomp$0 = segment, 0 === request$jscomp$0.status) {
						var prevTask$jscomp$0 = request.currentTask;
						request.currentTask = task;
						switchContext(task.context);
						var childrenLength = request$jscomp$0.children.length, chunkLength = request$jscomp$0.chunks.length, startNode$jscomp$0 = task.node;
						try {
							retryNode(request, task), pushSegmentFinale(request$jscomp$0.chunks, request.renderState, request$jscomp$0.lastPushedText, request$jscomp$0.textEmbedded), task.abortSet.delete(task), request$jscomp$0.status = 1, finishedTask(request, task.blockedBoundary, task.row, request$jscomp$0);
						} catch (thrownValue) {
							resetHooksState();
							request$jscomp$0.children.length = childrenLength;
							request$jscomp$0.chunks.length = chunkLength;
							var x$jscomp$0 = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue;
							if (request.aborted) thrownValue === SuspenseException && (task.thenableState = getThenableStateAfterSuspending()), request.currentTask = prevTask$jscomp$0, request$jscomp$0 = request, abortTask(task, request$jscomp$0), task.abortSet.delete(task), finishAbortedTask(task, request$jscomp$0, request$jscomp$0.fatalError);
							else {
								if ("object" === typeof x$jscomp$0 && null !== x$jscomp$0) {
									if ("function" === typeof x$jscomp$0.then) {
										request$jscomp$0.status = 0;
										task.thenableState = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
										var ping$jscomp$0 = task.ping;
										x$jscomp$0.then(ping$jscomp$0.resolve, ping$jscomp$0.reject);
										break a;
									}
									if ("Maximum call stack size exceeded" === x$jscomp$0.message && task.node !== startNode$jscomp$0) {
										request$jscomp$0.status = 0;
										task.thenableState = null;
										request.pingedTasks.push(task);
										break a;
									}
								}
								var errorInfo$jscomp$0 = getThrownInfo(task.componentStack);
								task.abortSet.delete(task);
								request$jscomp$0.status = 4;
								var boundary$jscomp$0 = task.blockedBoundary, row = task.row;
								null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row);
								request.allPendingTasks--;
								if (null === boundary$jscomp$0) if (isRecoverableError(x$jscomp$0)) {
									var fatalRecoverableError = cloneRecoverableErrorAsFatal(x$jscomp$0);
									logRecoverableError(request, fatalRecoverableError, errorInfo$jscomp$0);
									fatalError(request, fatalRecoverableError);
								} else logRecoverableError(request, x$jscomp$0, errorInfo$jscomp$0), fatalError(request, x$jscomp$0);
								else {
									var errorDigest$jscomp$0 = logRecoverableError(request, x$jscomp$0, errorInfo$jscomp$0);
									boundary$jscomp$0.pendingTasks--;
									if (4 !== boundary$jscomp$0.status) {
										boundary$jscomp$0.status = 4;
										boundary$jscomp$0.errorDigest = errorDigest$jscomp$0;
										untrackBoundary(request, boundary$jscomp$0);
										var boundaryRow = boundary$jscomp$0.row;
										null !== boundaryRow && (request.allPendingTasks++, 0 === --boundaryRow.pendingTasks && finishSuspenseListRow(request, boundaryRow), request.allPendingTasks--);
										boundary$jscomp$0.parentFlushed && request.clientRenderedBoundaries.push(boundary$jscomp$0);
										0 === request.pendingRootTasks && null === request.trackedPostpones && null !== boundary$jscomp$0.preamble && preparePreamble(request);
									}
									0 === request.allPendingTasks && completeAll(request);
								}
							}
						} finally {
							request.currentTask = prevTask$jscomp$0;
						}
					}
				}
				pingedTasks.splice(0, i);
				null !== request$jscomp$1.destination && flushCompletedQueues(request$jscomp$1, request$jscomp$1.destination);
			} catch (error) {
				logRecoverableError(request$jscomp$1, error, {}), fatalError(request$jscomp$1, error);
			} finally {
				currentResumableState = prevResumableState, ReactSharedInternals.H = prevDispatcher, ReactSharedInternals.A = prevAsyncDispatcher, prevDispatcher === HooksDispatcher && switchContext(prevContext), currentRequest = prevRequest;
			}
		}
	}
	function preparePreambleFromSubtree(request, segment, collectedPreambleSegments) {
		segment.preambleChildren.length && collectedPreambleSegments.push(segment.preambleChildren);
		for (var pendingPreambles = !1, i = 0; i < segment.children.length; i++) pendingPreambles = preparePreambleFromSegment(request, segment.children[i], collectedPreambleSegments) || pendingPreambles;
		return pendingPreambles;
	}
	function preparePreambleFromSegment(request, segment, collectedPreambleSegments) {
		var boundary = segment.boundary;
		if (null === boundary) return preparePreambleFromSubtree(request, segment, collectedPreambleSegments);
		var preamble = boundary.preamble;
		if (null === preamble) return !1;
		switch (boundary.status) {
			case 1:
				hoistPreambleState(request.renderState, preamble.content);
				request.byteSize += boundary.byteSize;
				segment = boundary.completedSegments[0];
				if (!segment) throw Error("A previously unvisited boundary must have exactly one root segment. This is a bug in React.");
				return preparePreambleFromSubtree(request, segment, collectedPreambleSegments);
			case 5: if (null !== request.trackedPostpones) return !0;
			case 4: if (1 === segment.status) return hoistPreambleState(request.renderState, preamble.fallback), preparePreambleFromSubtree(request, segment, collectedPreambleSegments);
			default: return !0;
		}
	}
	function preparePreamble(request) {
		if (request.completedRootSegment && null === request.completedPreambleSegments) {
			var collectedPreambleSegments = [], originalRequestByteSize = request.byteSize, hasPendingPreambles = preparePreambleFromSegment(request, request.completedRootSegment, collectedPreambleSegments), preamble = request.renderState.preamble;
			!1 === hasPendingPreambles || preamble.headChunks && preamble.bodyChunks ? request.completedPreambleSegments = collectedPreambleSegments : request.byteSize = originalRequestByteSize;
		}
	}
	function flushSubtree(request, destination, segment, hoistableState) {
		segment.parentFlushed = !0;
		switch (segment.status) {
			case 0: segment.id = request.nextSegmentId++;
			case 5: return hoistableState = segment.id, segment.lastPushedText = !1, segment.textEmbedded = !1, request = request.renderState, destination.push("<template id=\""), destination.push(request.placeholderPrefix), request = hoistableState.toString(16), destination.push(request), destination.push("\"></template>");
			case 1:
				segment.status = 2;
				var r = !0, chunks = segment.chunks, chunkIdx = 0;
				segment = segment.children;
				for (var childIdx = 0; childIdx < segment.length; childIdx++) {
					for (r = segment[childIdx]; chunkIdx < r.index; chunkIdx++) destination.push(chunks[chunkIdx]);
					r = flushSegment(request, destination, r, hoistableState);
				}
				for (; chunkIdx < chunks.length - 1; chunkIdx++) destination.push(chunks[chunkIdx]);
				chunkIdx < chunks.length && (r = destination.push(chunks[chunkIdx]));
				return r;
			case 3: return !0;
			default: throw Error("Aborted, errored or already flushed boundaries should not be flushed again. This is a bug in React.");
		}
	}
	var flushedByteSize = 0;
	function flushSegment(request, destination, segment, hoistableState) {
		var boundary = segment.boundary;
		if (null === boundary) return flushSubtree(request, destination, segment, hoistableState);
		segment.boundary = null;
		boundary.parentFlushed = !0;
		if (4 === boundary.status) {
			var row = boundary.row;
			null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row);
			request.renderState.generateStaticMarkup || (boundary = boundary.errorDigest, destination.push("<!--$!-->"), destination.push("<template"), null != boundary && (destination.push(" data-dgst=\""), boundary = escapeTextForBrowser(boundary), destination.push(boundary), destination.push("\"")), destination.push("></template>"));
			flushSubtree(request, destination, segment, hoistableState);
			request = request.renderState.generateStaticMarkup ? !0 : destination.push("<!--/$-->");
			return request;
		}
		if (1 !== boundary.status) return 0 === boundary.status && (boundary.rootSegmentID = request.nextSegmentId++), 0 < boundary.completedSegments.length && request.partialBoundaries.push(boundary), writeStartPendingSuspenseBoundary(destination, request.renderState, boundary.rootSegmentID), hoistableState && hoistHoistables(hoistableState, boundary.fallbackState), flushSubtree(request, destination, segment, hoistableState), destination.push("<!--/$-->");
		if (!flushingPartialBoundaries && isEligibleForOutlining(request, boundary) && (flushedByteSize + boundary.byteSize > request.progressiveChunkSize || boundary.defer)) return boundary.rootSegmentID = request.nextSegmentId++, request.completedBoundaries.push(boundary), writeStartPendingSuspenseBoundary(destination, request.renderState, boundary.rootSegmentID), flushSubtree(request, destination, segment, hoistableState), destination.push("<!--/$-->");
		flushedByteSize += boundary.byteSize;
		hoistableState && hoistHoistables(hoistableState, boundary.contentState);
		segment = boundary.row;
		null !== segment && isEligibleForOutlining(request, boundary) && 0 === --segment.pendingTasks && finishSuspenseListRow(request, segment);
		request.renderState.generateStaticMarkup || destination.push("<!--$-->");
		segment = boundary.completedSegments;
		if (1 !== segment.length) throw Error("A previously unvisited boundary must have exactly one root segment. This is a bug in React.");
		flushSegment(request, destination, segment[0], hoistableState);
		request = request.renderState.generateStaticMarkup ? !0 : destination.push("<!--/$-->");
		return request;
	}
	function flushSegmentContainer(request, destination, segment, hoistableState) {
		writeStartSegment(destination, request.renderState, segment.parentFormatContext, segment.id);
		flushSegment(request, destination, segment, hoistableState);
		return writeEndSegment(destination, segment.parentFormatContext);
	}
	function flushCompletedBoundary(request, destination, boundary) {
		flushedByteSize = boundary.byteSize;
		for (var completedSegments = boundary.completedSegments, i = 0; i < completedSegments.length; i++) flushPartiallyCompletedSegment(request, destination, boundary, completedSegments[i]);
		completedSegments.length = 0;
		completedSegments = boundary.row;
		null !== completedSegments && isEligibleForOutlining(request, boundary) && 0 === --completedSegments.pendingTasks && finishSuspenseListRow(request, completedSegments);
		writeHoistablesForBoundary(destination, boundary.contentState, request.renderState);
		completedSegments = request.resumableState;
		request = request.renderState;
		i = boundary.rootSegmentID;
		boundary = boundary.contentState;
		var requiresStyleInsertion = request.stylesToHoist, requiresViewTransitions = 0 !== (completedSegments.instructions & 128);
		request.stylesToHoist = !1;
		destination.push(request.startInlineScript);
		destination.push(">");
		requiresStyleInsertion ? (0 === (completedSegments.instructions & 4) && (completedSegments.instructions |= 4, destination.push("$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data=\"$!\",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};")), 0 === (completedSegments.instructions & 2) && (completedSegments.instructions |= 2, destination.push("$RB=[];$RV=function(a){$RT=performance.now();for(var b=0;b<a.length;b+=2){var c=a[b],e=a[b+1];null!==e.parentNode&&e.parentNode.removeChild(e);var f=c.parentNode;if(f){var g=c.previousSibling,h=0;do{if(c&&8===c.nodeType){var d=c.data;if(\"/$\"===d||\"/&\"===d)if(0===h)break;else h--;else\"$\"!==d&&\"$?\"!==d&&\"$~\"!==d&&\"$!\"!==d&&\"&\"!==d||h++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;e.firstChild;)f.insertBefore(e.firstChild,c);g.data=\"$\";g._reactRetry&&requestAnimationFrame(g._reactRetry)}}a.length=0};\n$RC=function(a,b){if(b=document.getElementById(b))(a=document.getElementById(a))?(a.previousSibling.data=\"$~\",$RB.push(a,b),2===$RB.length&&(\"number\"!==typeof $RT?requestAnimationFrame($RV.bind(null,$RB)):(a=performance.now(),setTimeout($RV.bind(null,$RB),2300>a&&2E3<a?2300-a:$RT+300-a)))):b.parentNode.removeChild(b)};")), requiresViewTransitions && 0 === (completedSegments.instructions & 256) && (completedSegments.instructions |= 256, destination.push("$RV=function(B,g){function h(a,c){var e=a.getAttribute(c);e&&(c=a.style,l.push(a,c.viewTransitionName,c.viewTransitionClass),\"auto\"!==e&&(c.viewTransitionClass=e),(a=a.getAttribute(\"vt-name\"))||(a=\"_T_\"+N++ +\"_\"),a=CSS.escape(a)!==a?\"r-\"+btoa(a).replace(/=/g,\"\"):a,c.viewTransitionName=a,C=!0)}var C=!1,N=0,l=[];try{var f=document.__reactViewTransition;if(f){f.finished.finally($RV.bind(null,g));return}var m=new Map;for(f=1;f<g.length;f+=2)for(var k=g[f].querySelectorAll(\"[vt-share]\"),d=0;d<k.length;d++){var b=k[d];m.set(b.getAttribute(\"vt-name\"),b)}var u=[];for(k=0;k<g.length;k+=2){var D=g[k],x=D.parentNode;if(x){var v=x.getBoundingClientRect();if(v.left||v.top||v.width||v.height){b=D;for(f=0;b;){if(8===b.nodeType){var t=b.data;if(\"/$\"===t)if(0===f)break;else f--;else\"$\"!==t&&\"$?\"!==t&&\"$~\"!==t&&\"$!\"!==t||f++}else if(1===b.nodeType){d=b;var E=d.getAttribute(\"vt-name\"),y=m.get(E);h(d,y?\"vt-share\":\"vt-exit\");y&&(h(y,\"vt-share\"),m.set(E,null));for(var F=d.querySelectorAll(\"[vt-share]\"),\nz=0;z<F.length;z++){var G=F[z],H=G.getAttribute(\"vt-name\"),I=m.get(H);I&&(h(G,\"vt-share\"),h(I,\"vt-share\"),m.set(H,null))}var J=d.querySelectorAll(\"[vt-parent-exit]\");for(d=0;d<J.length;d++)h(J[d],\"vt-parent-exit\")}b=b.nextSibling}for(var K=g[k+1],n=K.firstElementChild;n;){null!==m.get(n.getAttribute(\"vt-name\"))&&h(n,\"vt-enter\");var L=n.querySelectorAll(\"[vt-parent-enter]\");for(b=0;b<L.length;b++)h(L[b],\"vt-parent-enter\");n=n.nextElementSibling}b=x;do for(var p=b.firstElementChild;p;){var M=p.getAttribute(\"vt-update\");\nM&&\"none\"!==M&&!l.includes(p)&&h(p,\"vt-update\");p=p.nextElementSibling}while((b=b.parentNode)&&1===b.nodeType&&\"none\"!==b.getAttribute(\"vt-update\"));u.push.apply(u,K.querySelectorAll('img[src]:not([loading=\"lazy\"])'))}}}if(C){var A=document.__reactViewTransition=document.startViewTransition({update:function(){B(g);for(var a=[document.documentElement.clientHeight,document.fonts.ready],c={},e=0;e<u.length;c={g:c.g},e++)if(c.g=u[e],!c.g.complete){var q=c.g.getBoundingClientRect();0<q.bottom&&0<q.right&&\nq.top<window.innerHeight&&q.left<window.innerWidth&&(q=new Promise(function(w){return function(r){w.g.addEventListener(\"load\",r);w.g.addEventListener(\"error\",r)}}(c)),a.push(q))}return Promise.race([Promise.all(a),new Promise(function(w){var r=performance.now();setTimeout(w,2300>r&&2E3<r?2300-r:500)})])},types:[]});A.ready.finally(function(){for(var a=l.length-3;0<=a;a-=3){var c=l[a],e=c.style;e.viewTransitionName=l[a+1];e.viewTransitionClass=l[a+1];\"\"===c.getAttribute(\"style\")&&c.removeAttribute(\"style\")}});\nA.finished.finally(function(){document.__reactViewTransition===A&&(document.__reactViewTransition=null)});$RB=[];return}}catch(a){}B(g)}.bind(null,$RV);")), 0 === (completedSegments.instructions & 8) ? (completedSegments.instructions |= 8, destination.push("$RM=new Map;$RR=function(n,w,p){function u(q){this._p=null;q()}for(var r=new Map,t=document,h,b,e=t.querySelectorAll(\"link[data-precedence],style[data-precedence]\"),v=[],k=0;b=e[k++];)\"not all\"===b.getAttribute(\"media\")?v.push(b):(\"LINK\"===b.tagName&&$RM.set(b.getAttribute(\"href\"),b),r.set(b.dataset.precedence,h=b));e=0;b=[];var l,a;for(k=!0;;){if(k){var f=p[e++];if(!f){k=!1;e=0;continue}var c=!1,m=0;var d=f[m++];if(a=$RM.get(d)){var g=a._p;c=!0}else{a=t.createElement(\"link\");a.href=d;a.rel=\n\"stylesheet\";for(a.dataset.precedence=l=f[m++];g=f[m++];)a.setAttribute(g,f[m++]);g=a._p=new Promise(function(q,x){a.onload=u.bind(a,q);a.onerror=u.bind(a,x)});$RM.set(d,a)}d=a.getAttribute(\"media\");!g||d&&!matchMedia(d).matches||b.push(g);if(c)continue}else{a=v[e++];if(!a)break;l=a.getAttribute(\"data-precedence\");a.removeAttribute(\"media\")}c=r.get(l)||h;c===h&&(h=a);r.set(l,a);c?c.parentNode.insertBefore(a,c.nextSibling):(c=t.head,c.insertBefore(a,c.firstChild))}if(p=document.getElementById(n))p.previousSibling.data=\n\"$~\";Promise.all(b).then($RC.bind(null,n,w),$RX.bind(null,n,\"CSS failed to load\"))};$RR(\"")) : destination.push("$RR(\"")) : (0 === (completedSegments.instructions & 2) && (completedSegments.instructions |= 2, destination.push("$RB=[];$RV=function(a){$RT=performance.now();for(var b=0;b<a.length;b+=2){var c=a[b],e=a[b+1];null!==e.parentNode&&e.parentNode.removeChild(e);var f=c.parentNode;if(f){var g=c.previousSibling,h=0;do{if(c&&8===c.nodeType){var d=c.data;if(\"/$\"===d||\"/&\"===d)if(0===h)break;else h--;else\"$\"!==d&&\"$?\"!==d&&\"$~\"!==d&&\"$!\"!==d&&\"&\"!==d||h++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;e.firstChild;)f.insertBefore(e.firstChild,c);g.data=\"$\";g._reactRetry&&requestAnimationFrame(g._reactRetry)}}a.length=0};\n$RC=function(a,b){if(b=document.getElementById(b))(a=document.getElementById(a))?(a.previousSibling.data=\"$~\",$RB.push(a,b),2===$RB.length&&(\"number\"!==typeof $RT?requestAnimationFrame($RV.bind(null,$RB)):(a=performance.now(),setTimeout($RV.bind(null,$RB),2300>a&&2E3<a?2300-a:$RT+300-a)))):b.parentNode.removeChild(b)};")), requiresViewTransitions && 0 === (completedSegments.instructions & 256) && (completedSegments.instructions |= 256, destination.push("$RV=function(B,g){function h(a,c){var e=a.getAttribute(c);e&&(c=a.style,l.push(a,c.viewTransitionName,c.viewTransitionClass),\"auto\"!==e&&(c.viewTransitionClass=e),(a=a.getAttribute(\"vt-name\"))||(a=\"_T_\"+N++ +\"_\"),a=CSS.escape(a)!==a?\"r-\"+btoa(a).replace(/=/g,\"\"):a,c.viewTransitionName=a,C=!0)}var C=!1,N=0,l=[];try{var f=document.__reactViewTransition;if(f){f.finished.finally($RV.bind(null,g));return}var m=new Map;for(f=1;f<g.length;f+=2)for(var k=g[f].querySelectorAll(\"[vt-share]\"),d=0;d<k.length;d++){var b=k[d];m.set(b.getAttribute(\"vt-name\"),b)}var u=[];for(k=0;k<g.length;k+=2){var D=g[k],x=D.parentNode;if(x){var v=x.getBoundingClientRect();if(v.left||v.top||v.width||v.height){b=D;for(f=0;b;){if(8===b.nodeType){var t=b.data;if(\"/$\"===t)if(0===f)break;else f--;else\"$\"!==t&&\"$?\"!==t&&\"$~\"!==t&&\"$!\"!==t||f++}else if(1===b.nodeType){d=b;var E=d.getAttribute(\"vt-name\"),y=m.get(E);h(d,y?\"vt-share\":\"vt-exit\");y&&(h(y,\"vt-share\"),m.set(E,null));for(var F=d.querySelectorAll(\"[vt-share]\"),\nz=0;z<F.length;z++){var G=F[z],H=G.getAttribute(\"vt-name\"),I=m.get(H);I&&(h(G,\"vt-share\"),h(I,\"vt-share\"),m.set(H,null))}var J=d.querySelectorAll(\"[vt-parent-exit]\");for(d=0;d<J.length;d++)h(J[d],\"vt-parent-exit\")}b=b.nextSibling}for(var K=g[k+1],n=K.firstElementChild;n;){null!==m.get(n.getAttribute(\"vt-name\"))&&h(n,\"vt-enter\");var L=n.querySelectorAll(\"[vt-parent-enter]\");for(b=0;b<L.length;b++)h(L[b],\"vt-parent-enter\");n=n.nextElementSibling}b=x;do for(var p=b.firstElementChild;p;){var M=p.getAttribute(\"vt-update\");\nM&&\"none\"!==M&&!l.includes(p)&&h(p,\"vt-update\");p=p.nextElementSibling}while((b=b.parentNode)&&1===b.nodeType&&\"none\"!==b.getAttribute(\"vt-update\"));u.push.apply(u,K.querySelectorAll('img[src]:not([loading=\"lazy\"])'))}}}if(C){var A=document.__reactViewTransition=document.startViewTransition({update:function(){B(g);for(var a=[document.documentElement.clientHeight,document.fonts.ready],c={},e=0;e<u.length;c={g:c.g},e++)if(c.g=u[e],!c.g.complete){var q=c.g.getBoundingClientRect();0<q.bottom&&0<q.right&&\nq.top<window.innerHeight&&q.left<window.innerWidth&&(q=new Promise(function(w){return function(r){w.g.addEventListener(\"load\",r);w.g.addEventListener(\"error\",r)}}(c)),a.push(q))}return Promise.race([Promise.all(a),new Promise(function(w){var r=performance.now();setTimeout(w,2300>r&&2E3<r?2300-r:500)})])},types:[]});A.ready.finally(function(){for(var a=l.length-3;0<=a;a-=3){var c=l[a],e=c.style;e.viewTransitionName=l[a+1];e.viewTransitionClass=l[a+1];\"\"===c.getAttribute(\"style\")&&c.removeAttribute(\"style\")}});\nA.finished.finally(function(){document.__reactViewTransition===A&&(document.__reactViewTransition=null)});$RB=[];return}}catch(a){}B(g)}.bind(null,$RV);")), destination.push("$RC(\""));
		completedSegments = i.toString(16);
		destination.push(request.boundaryPrefix);
		destination.push(completedSegments);
		destination.push("\",\"");
		destination.push(request.segmentPrefix);
		destination.push(completedSegments);
		requiresStyleInsertion ? (destination.push("\","), writeStyleResourceDependenciesInJS(destination, boundary)) : destination.push("\"");
		boundary = destination.push(")<\/script>");
		return writeBootstrap(destination, request) && boundary;
	}
	function flushPartiallyCompletedSegment(request, destination, boundary, segment) {
		if (2 === segment.status) return !0;
		var hoistableState = boundary.contentState, segmentID = segment.id;
		if (-1 === segmentID) {
			if (-1 === (segment.id = boundary.rootSegmentID)) throw Error("A root segment ID must have been assigned by now. This is a bug in React.");
			return flushSegmentContainer(request, destination, segment, hoistableState);
		}
		if (segmentID === boundary.rootSegmentID) return flushSegmentContainer(request, destination, segment, hoistableState);
		flushSegmentContainer(request, destination, segment, hoistableState);
		boundary = request.resumableState;
		request = request.renderState;
		destination.push(request.startInlineScript);
		destination.push(">");
		0 === (boundary.instructions & 1) ? (boundary.instructions |= 1, destination.push("$RS=function(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS(\"")) : destination.push("$RS(\"");
		destination.push(request.segmentPrefix);
		segmentID = segmentID.toString(16);
		destination.push(segmentID);
		destination.push("\",\"");
		destination.push(request.placeholderPrefix);
		destination.push(segmentID);
		destination = destination.push("\")<\/script>");
		return destination;
	}
	var flushingPartialBoundaries = !1;
	function flushCompletedQueues(request, destination) {
		try {
			if (!(0 < request.pendingRootTasks)) {
				var i, completedRootSegment = request.completedRootSegment;
				if (null !== completedRootSegment) {
					if (5 === completedRootSegment.status) return;
					var completedPreambleSegments = request.completedPreambleSegments;
					if (null === completedPreambleSegments) return;
					flushedByteSize = request.byteSize;
					var resumableState = request.resumableState, renderState = request.renderState, preamble = renderState.preamble, htmlChunks = preamble.htmlChunks, headChunks = preamble.headChunks, i$jscomp$0;
					if (htmlChunks) {
						for (i$jscomp$0 = 0; i$jscomp$0 < htmlChunks.length; i$jscomp$0++) destination.push(htmlChunks[i$jscomp$0]);
						if (headChunks) for (i$jscomp$0 = 0; i$jscomp$0 < headChunks.length; i$jscomp$0++) destination.push(headChunks[i$jscomp$0]);
						else {
							var chunk = startChunkForTag("head");
							destination.push(chunk);
							destination.push(">");
						}
					} else if (headChunks) for (i$jscomp$0 = 0; i$jscomp$0 < headChunks.length; i$jscomp$0++) destination.push(headChunks[i$jscomp$0]);
					var charsetChunks = renderState.charsetChunks;
					for (i$jscomp$0 = 0; i$jscomp$0 < charsetChunks.length; i$jscomp$0++) destination.push(charsetChunks[i$jscomp$0]);
					charsetChunks.length = 0;
					renderState.preconnects.forEach(flushResource, destination);
					renderState.preconnects.clear();
					var viewportChunks = renderState.viewportChunks;
					for (i$jscomp$0 = 0; i$jscomp$0 < viewportChunks.length; i$jscomp$0++) destination.push(viewportChunks[i$jscomp$0]);
					viewportChunks.length = 0;
					renderState.fontPreloads.forEach(flushResource, destination);
					renderState.fontPreloads.clear();
					renderState.highImagePreloads.forEach(flushResource, destination);
					renderState.highImagePreloads.clear();
					currentlyFlushingRenderState = renderState;
					renderState.styles.forEach(flushStylesInPreamble, destination);
					currentlyFlushingRenderState = null;
					var importMapChunks = renderState.importMapChunks;
					for (i$jscomp$0 = 0; i$jscomp$0 < importMapChunks.length; i$jscomp$0++) destination.push(importMapChunks[i$jscomp$0]);
					importMapChunks.length = 0;
					renderState.bootstrapScripts.forEach(flushResource, destination);
					renderState.scripts.forEach(flushResource, destination);
					renderState.scripts.clear();
					renderState.bulkPreloads.forEach(flushResource, destination);
					renderState.bulkPreloads.clear();
					resumableState.instructions |= 32;
					var hoistableChunks = renderState.hoistableChunks;
					for (i$jscomp$0 = 0; i$jscomp$0 < hoistableChunks.length; i$jscomp$0++) destination.push(hoistableChunks[i$jscomp$0]);
					for (resumableState = hoistableChunks.length = 0; resumableState < completedPreambleSegments.length; resumableState++) {
						var segments = completedPreambleSegments[resumableState];
						for (renderState = 0; renderState < segments.length; renderState++) flushSegment(request, destination, segments[renderState], null);
					}
					var preamble$jscomp$0 = request.renderState.preamble, headChunks$jscomp$0 = preamble$jscomp$0.headChunks;
					if (preamble$jscomp$0.htmlChunks || headChunks$jscomp$0) {
						var chunk$jscomp$0 = endChunkForTag("head");
						destination.push(chunk$jscomp$0);
					}
					var bodyChunks = preamble$jscomp$0.bodyChunks;
					if (bodyChunks) for (completedPreambleSegments = 0; completedPreambleSegments < bodyChunks.length; completedPreambleSegments++) destination.push(bodyChunks[completedPreambleSegments]);
					flushSegment(request, destination, completedRootSegment, null);
					request.completedRootSegment = null;
					var renderState$jscomp$0 = request.renderState;
					if (0 !== request.allPendingTasks || 0 !== request.clientRenderedBoundaries.length || 0 !== request.completedBoundaries.length || null !== request.trackedPostpones && (0 !== request.trackedPostpones.rootNodes.length || null !== request.trackedPostpones.rootSlots)) {
						var resumableState$jscomp$0 = request.resumableState;
						if (0 === (resumableState$jscomp$0.instructions & 64)) {
							resumableState$jscomp$0.instructions |= 64;
							destination.push(renderState$jscomp$0.startInlineScript);
							if (0 === (resumableState$jscomp$0.instructions & 32)) {
								resumableState$jscomp$0.instructions |= 32;
								var shellId = "_" + resumableState$jscomp$0.idPrefix + "R_";
								destination.push(" id=\"");
								var chunk$jscomp$1 = escapeTextForBrowser(shellId);
								destination.push(chunk$jscomp$1);
								destination.push("\"");
							}
							destination.push(">");
							destination.push("requestAnimationFrame(function(){$RT=performance.now()});");
							destination.push("<\/script>");
						}
					}
					writeBootstrap(destination, renderState$jscomp$0);
				}
				var renderState$jscomp$1 = request.renderState;
				completedRootSegment = 0;
				var viewportChunks$jscomp$0 = renderState$jscomp$1.viewportChunks;
				for (completedRootSegment = 0; completedRootSegment < viewportChunks$jscomp$0.length; completedRootSegment++) destination.push(viewportChunks$jscomp$0[completedRootSegment]);
				viewportChunks$jscomp$0.length = 0;
				renderState$jscomp$1.preconnects.forEach(flushResource, destination);
				renderState$jscomp$1.preconnects.clear();
				renderState$jscomp$1.fontPreloads.forEach(flushResource, destination);
				renderState$jscomp$1.fontPreloads.clear();
				renderState$jscomp$1.highImagePreloads.forEach(flushResource, destination);
				renderState$jscomp$1.highImagePreloads.clear();
				renderState$jscomp$1.styles.forEach(preloadLateStyles, destination);
				renderState$jscomp$1.scripts.forEach(flushResource, destination);
				renderState$jscomp$1.scripts.clear();
				renderState$jscomp$1.bulkPreloads.forEach(flushResource, destination);
				renderState$jscomp$1.bulkPreloads.clear();
				var hoistableChunks$jscomp$0 = renderState$jscomp$1.hoistableChunks;
				for (completedRootSegment = 0; completedRootSegment < hoistableChunks$jscomp$0.length; completedRootSegment++) destination.push(hoistableChunks$jscomp$0[completedRootSegment]);
				hoistableChunks$jscomp$0.length = 0;
				var clientRenderedBoundaries = request.clientRenderedBoundaries;
				for (i = 0; i < clientRenderedBoundaries.length; i++) {
					var boundary = clientRenderedBoundaries[i];
					renderState$jscomp$1 = destination;
					var resumableState$jscomp$1 = request.resumableState, renderState$jscomp$2 = request.renderState, id = boundary.rootSegmentID, errorDigest = boundary.errorDigest;
					renderState$jscomp$1.push(renderState$jscomp$2.startInlineScript);
					renderState$jscomp$1.push(">");
					0 === (resumableState$jscomp$1.instructions & 4) ? (resumableState$jscomp$1.instructions |= 4, renderState$jscomp$1.push("$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data=\"$!\",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};;$RX(\"")) : renderState$jscomp$1.push("$RX(\"");
					renderState$jscomp$1.push(renderState$jscomp$2.boundaryPrefix);
					var chunk$jscomp$2 = id.toString(16);
					renderState$jscomp$1.push(chunk$jscomp$2);
					renderState$jscomp$1.push("\"");
					if (null != errorDigest) if (renderState$jscomp$1.push(","), null == errorDigest) renderState$jscomp$1.push("null");
					else {
						var chunk$jscomp$3 = escapeJSStringsForInstructionScripts(errorDigest);
						renderState$jscomp$1.push(chunk$jscomp$3);
					}
					var JSCompiler_inline_result = renderState$jscomp$1.push(")<\/script>");
					if (!JSCompiler_inline_result) {
						request.destination = null;
						i++;
						clientRenderedBoundaries.splice(0, i);
						return;
					}
				}
				clientRenderedBoundaries.splice(0, i);
				var completedBoundaries = request.completedBoundaries;
				for (i = 0; i < completedBoundaries.length; i++) if (!flushCompletedBoundary(request, destination, completedBoundaries[i])) {
					request.destination = null;
					i++;
					completedBoundaries.splice(0, i);
					return;
				}
				completedBoundaries.splice(0, i);
				flushingPartialBoundaries = !0;
				var partialBoundaries = request.partialBoundaries;
				for (i = 0; i < partialBoundaries.length; i++) {
					var boundary$70 = partialBoundaries[i];
					a: {
						clientRenderedBoundaries = request;
						boundary = destination;
						flushedByteSize = boundary$70.byteSize;
						var completedSegments = boundary$70.completedSegments;
						for (JSCompiler_inline_result = 0; JSCompiler_inline_result < completedSegments.length; JSCompiler_inline_result++) if (!flushPartiallyCompletedSegment(clientRenderedBoundaries, boundary, boundary$70, completedSegments[JSCompiler_inline_result])) {
							JSCompiler_inline_result++;
							completedSegments.splice(0, JSCompiler_inline_result);
							var JSCompiler_inline_result$jscomp$0 = !1;
							break a;
						}
						completedSegments.splice(0, JSCompiler_inline_result);
						var row = boundary$70.row;
						null !== row && row.together && 1 === boundary$70.pendingTasks && (1 === row.pendingTasks ? unblockSuspenseListRow(clientRenderedBoundaries, row, row.hoistables) : row.pendingTasks--);
						JSCompiler_inline_result$jscomp$0 = writeHoistablesForBoundary(boundary, boundary$70.contentState, clientRenderedBoundaries.renderState);
					}
					if (!JSCompiler_inline_result$jscomp$0) {
						request.destination = null;
						i++;
						partialBoundaries.splice(0, i);
						return;
					}
				}
				partialBoundaries.splice(0, i);
				flushingPartialBoundaries = !1;
				var largeBoundaries = request.completedBoundaries;
				for (i = 0; i < largeBoundaries.length; i++) if (!flushCompletedBoundary(request, destination, largeBoundaries[i])) {
					request.destination = null;
					i++;
					largeBoundaries.splice(0, i);
					return;
				}
				largeBoundaries.splice(0, i);
			}
		} finally {
			flushingPartialBoundaries = !1, i = request.postponedState, null !== i && (i.nextSegmentId = request.nextSegmentId), 0 === request.allPendingTasks && 0 === request.clientRenderedBoundaries.length && 0 === request.completedBoundaries.length && (request.flushScheduled = !1, i = request.resumableState, i.hasBody && (partialBoundaries = endChunkForTag("body"), destination.push(partialBoundaries)), i.hasHtml && (i = endChunkForTag("html"), destination.push(i)), endRenderLifetime(request), request.status = 13, destination.push(null), request.destination = null);
		}
	}
	function enqueueFlush(request) {
		if (!1 === request.flushScheduled && 0 === request.pingedTasks.length && null !== request.destination) {
			request.flushScheduled = !0;
			var destination = request.destination;
			destination ? flushCompletedQueues(request, destination) : request.flushScheduled = !1;
		}
	}
	function startFlowing(request, destination) {
		if (12 === request.status) request.status = 13, request = request.fatalError, isRecoverableError(request) && (request = cloneRecoverableErrorAsFatal(request)), destination.destroy(request);
		else if (13 !== request.status && null === request.destination) {
			request.destination = destination;
			try {
				flushCompletedQueues(request, destination);
			} catch (error$72) {
				logRecoverableError(request, error$72, {}), fatalError(request, error$72);
			}
		}
	}
	function finishAbort(request, abortableTasks) {
		try {
			if (0 < abortableTasks.size) {
				var error = request.fatalError;
				abortableTasks.forEach(function(task) {
					return finishAbortedTask(task, request, error);
				});
				abortableTasks.clear();
			}
			null !== request.destination && flushCompletedQueues(request, request.destination);
		} catch (error$73) {
			logRecoverableError(request, error$73, {}), fatalError(request, error$73);
		}
	}
	function endRenderLifetime(request) {
		request = request.renderLifetimeController;
		null !== request && request.abort("The render ended.");
	}
	function abort(request, reason) {
		if (!(request.aborted || 11 !== request.status && 10 !== request.status)) {
			endRenderLifetime(request);
			var isRecoverableReason = "object" === typeof reason && null !== reason && reason.$$typeof === REACT_RECOVERABLE_TYPE;
			request.aborted = !0;
			reason = isRecoverableReason ? createRecoverableError(reason) : void 0 === reason ? Error("The render was aborted by the server without a reason.") : "object" === typeof reason && null !== reason && "function" === typeof reason.then ? Error("The render was aborted by the server with a promise.") : reason;
			request.fatalError = reason;
			reason = request.abortableTasks;
			reason.forEach(function(task) {
				return abortTask(task, request);
			});
			finishAbort(request, reason);
		}
	}
	function addToReplayParent(node, parentKeyPath, trackedPostpones) {
		if (null === parentKeyPath) trackedPostpones.rootNodes.push(node);
		else {
			var workingMap = trackedPostpones.workingMap, parentNode = workingMap.get(parentKeyPath);
			void 0 === parentNode && (parentNode = [
				parentKeyPath[1],
				parentKeyPath[2],
				[],
				null
			], workingMap.set(parentKeyPath, parentNode), addToReplayParent(parentNode, parentKeyPath[0], trackedPostpones));
			parentNode[2].push(node);
		}
	}
	function onError() {}
	function renderToStringImpl(children, options, generateStaticMarkup, abortReason) {
		var didFatal = !1, fatalError = null, result = "", readyToStream = !1;
		options = createResumableState(options ? options.identifierPrefix : void 0);
		children = createRequest(children, options, createRenderState(options, generateStaticMarkup), createFormatContext(0, null, 0, null), 1e400, onError, void 0, void 0, function() {
			readyToStream = !0;
		}, void 0, void 0, void 0);
		children.flushScheduled = null !== children.destination;
		performWork(children);
		10 === children.status && (children.status = 11);
		null === children.trackedPostpones && safelyEmitEarlyPreloads(children, 0 === children.pendingRootTasks);
		abort(children, abortReason);
		startFlowing(children, {
			push: function(chunk) {
				null !== chunk && (result += chunk);
				return !0;
			},
			destroy: function(error) {
				didFatal = !0;
				fatalError = error;
			}
		});
		if (didFatal && fatalError !== abortReason) throw fatalError;
		if (!readyToStream) throw Error("A component suspended while responding to synchronous input. This will cause the UI to be replaced with a loading indicator. To fix, updates that suspend should be wrapped with startTransition.");
		return result;
	}
	exports.renderToStaticMarkup = function(children, options) {
		return renderToStringImpl(children, options, !0, "The server used \"renderToStaticMarkup\" which does not support Suspense. If you intended to have the server wait for the suspended component please switch to \"renderToPipeableStream\" which supports Suspense on the server");
	};
	exports.renderToString = function(children, options) {
		return renderToStringImpl(children, options, !1, "The server used \"renderToString\" which does not support Suspense. If you intended for this Suspense boundary to render the fallback content on the server consider throwing an Error somewhere within the Suspense boundary. If you intended to have the server wait for the suspended component please switch to \"renderToPipeableStream\" which supports Suspense on the server");
	};
	exports.version = "19.3.1";
}));
// node_modules/react-dom/cjs/react-dom-server.node.production.js
/**
* @license React
* react-dom-server.node.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_server_node_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var util = __require("util"), crypto = __require("crypto"), async_hooks = __require("async_hooks"), React = require_react(), ReactDOM = require_react_dom(), stream = __require("stream"), REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_SCOPE_TYPE = Symbol.for("react.scope"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden"), REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key"), isArrayImpl = Array.isArray, hasOwnProperty = Object.prototype.hasOwnProperty, supportsArrayBufferDetached = hasOwnProperty.call(ArrayBuffer.prototype, "detached"), scheduleMicrotask = queueMicrotask;
	function flushBuffered(destination) {
		"function" === typeof destination.flush && destination.flush();
	}
	var currentView = null, writtenBytes = 0, destinationHasCapacity$1 = !0;
	function writeChunk(destination, chunk) {
		if ("string" === typeof chunk) {
			if (0 !== chunk.length) if (4096 < 3 * chunk.length) 0 < writtenBytes && (writeToDestination(destination, currentView.subarray(0, writtenBytes)), currentView = /* @__PURE__ */ new Uint8Array(4096), writtenBytes = 0), writeToDestination(destination, chunk);
			else {
				var target = currentView;
				0 < writtenBytes && (target = currentView.subarray(writtenBytes));
				target = textEncoder.encodeInto(chunk, target);
				var read = target.read;
				writtenBytes += target.written;
				read < chunk.length && (writeToDestination(destination, currentView.subarray(0, writtenBytes)), currentView = /* @__PURE__ */ new Uint8Array(4096), writtenBytes = textEncoder.encodeInto(chunk.slice(read), currentView).written);
				4096 === writtenBytes && (writeToDestination(destination, currentView), currentView = /* @__PURE__ */ new Uint8Array(4096), writtenBytes = 0);
			}
		} else if (0 === chunk.byteLength) {
			if (supportsArrayBufferDetached && chunk.buffer.detached) throw Error("Cannot transport a detached buffer. This usually happens when trying to transport multiple buffer-spanning views on the same underyling buffer. Either reuse the exact same view by identity or copy the underlying buffer manually via `view.slice()`.");
		} else 4096 < chunk.byteLength ? (0 < writtenBytes && (writeToDestination(destination, currentView.subarray(0, writtenBytes)), currentView = /* @__PURE__ */ new Uint8Array(4096), writtenBytes = 0), writeToDestination(destination, chunk)) : (target = currentView.length - writtenBytes, target < chunk.byteLength && (0 === target ? writeToDestination(destination, currentView) : (currentView.set(chunk.subarray(0, target), writtenBytes), writtenBytes += target, writeToDestination(destination, currentView), chunk = chunk.subarray(target)), currentView = /* @__PURE__ */ new Uint8Array(4096), writtenBytes = 0), currentView.set(chunk, writtenBytes), writtenBytes += chunk.byteLength, 4096 === writtenBytes && (writeToDestination(destination, currentView), currentView = /* @__PURE__ */ new Uint8Array(4096), writtenBytes = 0));
	}
	function writeToDestination(destination, view) {
		destination = destination.write(view);
		destinationHasCapacity$1 = destinationHasCapacity$1 && destination;
	}
	function writeChunkAndReturn(destination, chunk) {
		writeChunk(destination, chunk);
		return destinationHasCapacity$1;
	}
	function completeWriting(destination) {
		currentView && 0 < writtenBytes && destination.write(currentView.subarray(0, writtenBytes));
		currentView = null;
		writtenBytes = 0;
		destinationHasCapacity$1 = !0;
	}
	var textEncoder = new util.TextEncoder();
	function stringToPrecomputedChunk(content) {
		return textEncoder.encode(content);
	}
	function byteLengthOfChunk(chunk) {
		return "string" === typeof chunk ? Buffer.byteLength(chunk, "utf8") : chunk.byteLength;
	}
	var assign = Object.assign, VALID_ATTRIBUTE_NAME_REGEX = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), illegalAttributeNameCache = {}, validatedAttributeNameCache = {};
	function isAttributeNameSafe(attributeName) {
		if (hasOwnProperty.call(validatedAttributeNameCache, attributeName)) return !0;
		if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return !1;
		if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName)) return validatedAttributeNameCache[attributeName] = !0;
		illegalAttributeNameCache[attributeName] = !0;
		return !1;
	}
	var unitlessNumbers = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" ")), aliases = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), matchHtmlRegExp = /["'&<>]/;
	function escapeTextForBrowser(text) {
		if ("boolean" === typeof text || "number" === typeof text || "bigint" === typeof text) return "" + text;
		text = "" + text;
		var match = matchHtmlRegExp.exec(text);
		if (match) {
			var html = "", index, lastIndex = 0;
			for (index = match.index; index < text.length; index++) {
				switch (text.charCodeAt(index)) {
					case 34:
						match = "&quot;";
						break;
					case 38:
						match = "&amp;";
						break;
					case 39:
						match = "&#x27;";
						break;
					case 60:
						match = "&lt;";
						break;
					case 62:
						match = "&gt;";
						break;
					default: continue;
				}
				lastIndex !== index && (html += text.slice(lastIndex, index));
				lastIndex = index + 1;
				html += match;
			}
			text = lastIndex !== index ? html + text.slice(lastIndex, index) : html;
		}
		return text;
	}
	var uppercasePattern = /([A-Z])/g, msPattern = /^ms-/, isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function sanitizeURL(url) {
		return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
	}
	var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, sharedNotPendingObject = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, previousDispatcher = ReactDOMSharedInternals.d;
	ReactDOMSharedInternals.d = {
		f: previousDispatcher.f,
		r: previousDispatcher.r,
		D: prefetchDNS,
		C: preconnect,
		L: preload,
		m: preloadModule,
		X: preinitScript,
		S: preinitStyle,
		M: preinitModuleScript
	};
	var PRELOAD_NO_CREDS = [], currentlyFlushingRenderState = null;
	stringToPrecomputedChunk("\"></template>");
	var startInlineScript = stringToPrecomputedChunk("<script"), endInlineScript = stringToPrecomputedChunk("<\/script>"), startScriptSrc = stringToPrecomputedChunk("<script src=\""), startModuleSrc = stringToPrecomputedChunk("<script type=\"module\" src=\""), scriptNonce = stringToPrecomputedChunk(" nonce=\""), scriptIntegirty = stringToPrecomputedChunk(" integrity=\""), scriptCrossOrigin = stringToPrecomputedChunk(" crossorigin=\""), endAsyncScript = stringToPrecomputedChunk(" async=\"\"><\/script>"), startInlineStyle = stringToPrecomputedChunk("<style"), scriptRegex = /(<\/|<)(s)(cript)/gi;
	function scriptReplacer(match, prefix, s, suffix) {
		return "" + prefix + ("s" === s ? "\\u0073" : "\\u0053") + suffix;
	}
	var importMapScriptStart = stringToPrecomputedChunk("<script type=\"importmap\">"), importMapScriptEnd = stringToPrecomputedChunk("<\/script>");
	function createRenderState(resumableState, nonce, externalRuntimeConfig, importMap, onHeaders, maxHeadersLength) {
		externalRuntimeConfig = "string" === typeof nonce ? nonce : nonce && nonce.script;
		var inlineScriptWithNonce = void 0 === externalRuntimeConfig ? startInlineScript : stringToPrecomputedChunk("<script nonce=\"" + escapeTextForBrowser(externalRuntimeConfig) + "\""), nonceStyle = "string" === typeof nonce ? void 0 : nonce && nonce.style, inlineStyleWithNonce = void 0 === nonceStyle ? startInlineStyle : stringToPrecomputedChunk("<style nonce=\"" + escapeTextForBrowser(nonceStyle) + "\""), idPrefix = resumableState.idPrefix, bootstrapChunks = [], bootstrapScriptContent = resumableState.bootstrapScriptContent, bootstrapScripts = resumableState.bootstrapScripts, bootstrapModules = resumableState.bootstrapModules;
		void 0 !== bootstrapScriptContent && (bootstrapChunks.push(inlineScriptWithNonce), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(endOfStartTag, ("" + bootstrapScriptContent).replace(scriptRegex, scriptReplacer), endInlineScript));
		bootstrapScriptContent = [];
		void 0 !== importMap && (bootstrapScriptContent.push(void 0 === externalRuntimeConfig ? importMapScriptStart : stringToPrecomputedChunk("<script type=\"importmap\" nonce=\"" + escapeTextForBrowser(externalRuntimeConfig) + "\">")), bootstrapScriptContent.push(("" + JSON.stringify(importMap)).replace(scriptRegex, scriptReplacer)), bootstrapScriptContent.push(importMapScriptEnd));
		importMap = onHeaders ? {
			preconnects: "",
			fontPreloads: "",
			highImagePreloads: "",
			remainingCapacity: 2 + ("number" === typeof maxHeadersLength ? maxHeadersLength : 2e3)
		} : null;
		onHeaders = {
			placeholderPrefix: stringToPrecomputedChunk(idPrefix + "P:"),
			segmentPrefix: stringToPrecomputedChunk(idPrefix + "S:"),
			boundaryPrefix: stringToPrecomputedChunk(idPrefix + "B:"),
			startInlineScript: inlineScriptWithNonce,
			startInlineStyle: inlineStyleWithNonce,
			preamble: createPreambleState(),
			externalRuntimeScript: null,
			bootstrapChunks,
			importMapChunks: bootstrapScriptContent,
			onHeaders,
			headers: importMap,
			resets: {
				font: {},
				dns: {},
				connect: {
					default: {},
					anonymous: {},
					credentials: {}
				},
				image: {},
				style: {}
			},
			charsetChunks: [],
			viewportChunks: [],
			hoistableChunks: [],
			preconnects: /* @__PURE__ */ new Set(),
			fontPreloads: /* @__PURE__ */ new Set(),
			highImagePreloads: /* @__PURE__ */ new Set(),
			styles: /* @__PURE__ */ new Map(),
			bootstrapScripts: /* @__PURE__ */ new Set(),
			scripts: /* @__PURE__ */ new Set(),
			bulkPreloads: /* @__PURE__ */ new Set(),
			preloads: {
				images: /* @__PURE__ */ new Map(),
				stylesheets: /* @__PURE__ */ new Map(),
				scripts: /* @__PURE__ */ new Map(),
				moduleScripts: /* @__PURE__ */ new Map()
			},
			nonce: {
				script: externalRuntimeConfig,
				style: nonceStyle
			},
			hoistableState: null,
			stylesToHoist: !1
		};
		if (void 0 !== bootstrapScripts) for (importMap = 0; importMap < bootstrapScripts.length; importMap++) idPrefix = bootstrapScripts[importMap], nonceStyle = inlineScriptWithNonce = void 0, inlineStyleWithNonce = {
			rel: "preload",
			as: "script",
			fetchPriority: "low",
			nonce
		}, "string" === typeof idPrefix ? inlineStyleWithNonce.href = maxHeadersLength = idPrefix : (inlineStyleWithNonce.href = maxHeadersLength = idPrefix.src, inlineStyleWithNonce.integrity = nonceStyle = "string" === typeof idPrefix.integrity ? idPrefix.integrity : void 0, inlineStyleWithNonce.crossOrigin = inlineScriptWithNonce = "string" === typeof idPrefix || null == idPrefix.crossOrigin ? void 0 : "use-credentials" === idPrefix.crossOrigin ? "use-credentials" : ""), idPrefix = resumableState, bootstrapScriptContent = maxHeadersLength, idPrefix.scriptResources[bootstrapScriptContent] = null, idPrefix.moduleScriptResources[bootstrapScriptContent] = null, idPrefix = [], pushLinkImpl(idPrefix, inlineStyleWithNonce), onHeaders.bootstrapScripts.add(idPrefix), bootstrapChunks.push(startScriptSrc, escapeTextForBrowser(maxHeadersLength), attributeEnd), externalRuntimeConfig && bootstrapChunks.push(scriptNonce, escapeTextForBrowser(externalRuntimeConfig), attributeEnd), "string" === typeof nonceStyle && bootstrapChunks.push(scriptIntegirty, escapeTextForBrowser(nonceStyle), attributeEnd), "string" === typeof inlineScriptWithNonce && bootstrapChunks.push(scriptCrossOrigin, escapeTextForBrowser(inlineScriptWithNonce), attributeEnd), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(endAsyncScript);
		if (void 0 !== bootstrapModules) for (nonce = 0; nonce < bootstrapModules.length; nonce++) nonceStyle = bootstrapModules[nonce], maxHeadersLength = importMap = void 0, inlineScriptWithNonce = {
			rel: "modulepreload",
			fetchPriority: "low",
			nonce: externalRuntimeConfig
		}, "string" === typeof nonceStyle ? inlineScriptWithNonce.href = bootstrapScripts = nonceStyle : (inlineScriptWithNonce.href = bootstrapScripts = nonceStyle.src, inlineScriptWithNonce.integrity = maxHeadersLength = "string" === typeof nonceStyle.integrity ? nonceStyle.integrity : void 0, inlineScriptWithNonce.crossOrigin = importMap = "string" === typeof nonceStyle || null == nonceStyle.crossOrigin ? void 0 : "use-credentials" === nonceStyle.crossOrigin ? "use-credentials" : ""), nonceStyle = resumableState, inlineStyleWithNonce = bootstrapScripts, nonceStyle.scriptResources[inlineStyleWithNonce] = null, nonceStyle.moduleScriptResources[inlineStyleWithNonce] = null, nonceStyle = [], pushLinkImpl(nonceStyle, inlineScriptWithNonce), onHeaders.bootstrapScripts.add(nonceStyle), bootstrapChunks.push(startModuleSrc, escapeTextForBrowser(bootstrapScripts), attributeEnd), externalRuntimeConfig && bootstrapChunks.push(scriptNonce, escapeTextForBrowser(externalRuntimeConfig), attributeEnd), "string" === typeof maxHeadersLength && bootstrapChunks.push(scriptIntegirty, escapeTextForBrowser(maxHeadersLength), attributeEnd), "string" === typeof importMap && bootstrapChunks.push(scriptCrossOrigin, escapeTextForBrowser(importMap), attributeEnd), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(endAsyncScript);
		return onHeaders;
	}
	function createResumableState(identifierPrefix, externalRuntimeConfig, bootstrapScriptContent, bootstrapScripts, bootstrapModules) {
		return {
			idPrefix: void 0 === identifierPrefix ? "" : identifierPrefix,
			nextFormID: 0,
			streamingFormat: 0,
			bootstrapScriptContent,
			bootstrapScripts,
			bootstrapModules,
			instructions: 0,
			hasBody: !1,
			hasHtml: !1,
			unknownResources: {},
			dnsResources: {},
			connectResources: {
				default: {},
				anonymous: {},
				credentials: {}
			},
			imageResources: {},
			styleResources: {},
			scriptResources: {},
			moduleUnknownResources: {},
			moduleScriptResources: {}
		};
	}
	function createPreambleState() {
		return {
			htmlChunks: null,
			headChunks: null,
			bodyChunks: null
		};
	}
	function createFormatContext(insertionMode, selectedValue, tagScope, viewTransition) {
		return {
			insertionMode,
			selectedValue,
			tagScope,
			viewTransition
		};
	}
	function createRootFormatContext(namespaceURI) {
		return createFormatContext("http://www.w3.org/2000/svg" === namespaceURI ? 4 : "http://www.w3.org/1998/Math/MathML" === namespaceURI ? 5 : 0, null, 0, null);
	}
	function getChildFormatContext(parentContext, type, props) {
		var subtreeScope = parentContext.tagScope & -25;
		switch (type) {
			case "noscript": return createFormatContext(2, null, subtreeScope | 1, null);
			case "select": return createFormatContext(2, null != props.value ? props.value : props.defaultValue, subtreeScope, null);
			case "svg": return createFormatContext(4, null, subtreeScope, null);
			case "picture": return createFormatContext(2, null, subtreeScope | 2, null);
			case "math": return createFormatContext(5, null, subtreeScope, null);
			case "foreignObject": return createFormatContext(2, null, subtreeScope, null);
			case "table": return createFormatContext(6, null, subtreeScope, null);
			case "thead":
			case "tbody":
			case "tfoot": return createFormatContext(7, null, subtreeScope, null);
			case "colgroup": return createFormatContext(9, null, subtreeScope, null);
			case "tr": return createFormatContext(8, null, subtreeScope, null);
			case "head":
				if (2 > parentContext.insertionMode) return createFormatContext(3, null, subtreeScope, null);
				break;
			case "html": if (0 === parentContext.insertionMode) return createFormatContext(1, null, subtreeScope, null);
		}
		return 6 <= parentContext.insertionMode || 2 > parentContext.insertionMode ? createFormatContext(2, null, subtreeScope, null) : null !== parentContext.viewTransition || parentContext.tagScope !== subtreeScope ? createFormatContext(parentContext.insertionMode, parentContext.selectedValue, subtreeScope, null) : parentContext;
	}
	function getSuspenseViewTransition(parentViewTransition) {
		return null === parentViewTransition ? null : {
			update: parentViewTransition.update,
			enter: "none",
			exit: "none",
			share: parentViewTransition.update,
			parentEnter: "none",
			parentExit: "none",
			name: parentViewTransition.autoName,
			autoName: parentViewTransition.autoName,
			nameIdx: 0
		};
	}
	function getSuspenseFallbackFormatContext(resumableState, parentContext) {
		parentContext.tagScope & 32 && (resumableState.instructions |= 128);
		return createFormatContext(parentContext.insertionMode, parentContext.selectedValue, parentContext.tagScope | 12, getSuspenseViewTransition(parentContext.viewTransition));
	}
	function getSuspenseContentFormatContext(resumableState, parentContext) {
		resumableState = getSuspenseViewTransition(parentContext.viewTransition);
		var subtreeScope = parentContext.tagScope | 16;
		null !== resumableState && "none" !== resumableState.share && (subtreeScope |= 64);
		return createFormatContext(parentContext.insertionMode, parentContext.selectedValue, subtreeScope, resumableState);
	}
	function makeId(resumableState, treeId, localId) {
		resumableState = "_" + resumableState.idPrefix + "R_" + treeId;
		0 < localId && (resumableState += "H" + localId.toString(32));
		return resumableState + "_";
	}
	var textSeparator = stringToPrecomputedChunk("<!-- -->");
	function pushTextInstance(target, text, renderState, textEmbedded) {
		if ("" === text) return textEmbedded;
		textEmbedded && target.push(textSeparator);
		target.push(escapeTextForBrowser(text));
		return !0;
	}
	function pushViewTransitionAttributes(target, formatContext) {
		formatContext = formatContext.viewTransition;
		null !== formatContext && ("auto" !== formatContext.name && (pushStringAttribute(target, "vt-name", 0 === formatContext.nameIdx ? formatContext.name : formatContext.name + "_" + formatContext.nameIdx), formatContext.nameIdx++), pushStringAttribute(target, "vt-update", formatContext.update), "none" !== formatContext.enter && pushStringAttribute(target, "vt-enter", formatContext.enter), "none" !== formatContext.exit && pushStringAttribute(target, "vt-exit", formatContext.exit), "none" !== formatContext.share && pushStringAttribute(target, "vt-share", formatContext.share));
	}
	var styleNameCache = /* @__PURE__ */ new Map(), styleAttributeStart = stringToPrecomputedChunk(" style=\""), styleAssign = stringToPrecomputedChunk(":"), styleSeparator = stringToPrecomputedChunk(";");
	function pushStyleAttribute(target, style) {
		if ("object" !== typeof style) throw Error("The `style` prop expects a mapping from style properties to values, not a string. For example, style={{marginRight: spacing + 'em'}} when using JSX.");
		var isFirst = !0, styleName;
		for (styleName in style) if (hasOwnProperty.call(style, styleName)) {
			var styleValue = style[styleName];
			if (null != styleValue && "boolean" !== typeof styleValue && "" !== styleValue) {
				if (0 === styleName.indexOf("--")) {
					var nameChunk = escapeTextForBrowser(styleName);
					styleValue = escapeTextForBrowser(("" + styleValue).trim());
				} else nameChunk = styleNameCache.get(styleName), void 0 === nameChunk && (nameChunk = stringToPrecomputedChunk(escapeTextForBrowser(styleName.replace(uppercasePattern, "-$1").toLowerCase().replace(msPattern, "-ms-"))), styleNameCache.set(styleName, nameChunk)), styleValue = "number" === typeof styleValue ? 0 === styleValue || unitlessNumbers.has(styleName) ? "" + styleValue : styleValue + "px" : escapeTextForBrowser(("" + styleValue).trim());
				isFirst ? (isFirst = !1, target.push(styleAttributeStart, nameChunk, styleAssign, styleValue)) : target.push(styleSeparator, nameChunk, styleAssign, styleValue);
			}
		}
		isFirst || target.push(attributeEnd);
	}
	var attributeSeparator = stringToPrecomputedChunk(" "), attributeAssign = stringToPrecomputedChunk("=\""), attributeEnd = stringToPrecomputedChunk("\""), attributeEmptyString = stringToPrecomputedChunk("=\"\"");
	function pushBooleanAttribute(target, name, value) {
		value && "function" !== typeof value && "symbol" !== typeof value && target.push(attributeSeparator, name, attributeEmptyString);
	}
	function pushStringAttribute(target, name, value) {
		"function" !== typeof value && "symbol" !== typeof value && "boolean" !== typeof value && target.push(attributeSeparator, name, attributeAssign, escapeTextForBrowser(value), attributeEnd);
	}
	var actionJavaScriptURL = stringToPrecomputedChunk(escapeTextForBrowser("javascript:throw new Error('React form unexpectedly submitted.')")), startHiddenInputChunk = stringToPrecomputedChunk("<input type=\"hidden\"");
	function pushAdditionalFormField(value, key) {
		this.push(startHiddenInputChunk);
		validateAdditionalFormField(value);
		pushStringAttribute(this, "name", key);
		pushStringAttribute(this, "value", value);
		this.push(endOfStartTagSelfClosing);
	}
	function validateAdditionalFormField(value) {
		if ("string" !== typeof value) throw Error("File/Blob fields are not yet supported in progressive forms. Will fallback to client hydration.");
	}
	function getCustomFormFields(resumableState, formAction) {
		if ("function" === typeof formAction.$$FORM_ACTION) {
			var id = resumableState.nextFormID++;
			resumableState = resumableState.idPrefix + id;
			try {
				var customFields = formAction.$$FORM_ACTION(resumableState);
				if (customFields) customFields.data?.forEach(validateAdditionalFormField);
				return customFields;
			} catch (x) {
				if ("object" === typeof x && null !== x && "function" === typeof x.then) throw x;
			}
		}
		return null;
	}
	function pushFormActionAttribute(target, resumableState, renderState, formAction, formEncType, formMethod, formTarget, name) {
		var formData = null;
		if ("function" === typeof formAction) {
			var customFields = getCustomFormFields(resumableState, formAction);
			null !== customFields ? (name = customFields.name, formAction = customFields.action || "", formEncType = customFields.encType, formMethod = customFields.method, formTarget = customFields.target, formData = customFields.data) : (target.push(attributeSeparator, "formAction", attributeAssign, actionJavaScriptURL, attributeEnd), formTarget = formMethod = formEncType = formAction = name = null, injectFormReplayingRuntime(resumableState, renderState));
		}
		null != name && pushAttribute(target, "name", name);
		null != formAction && pushAttribute(target, "formAction", formAction);
		null != formEncType && pushAttribute(target, "formEncType", formEncType);
		null != formMethod && pushAttribute(target, "formMethod", formMethod);
		null != formTarget && pushAttribute(target, "formTarget", formTarget);
		return formData;
	}
	function pushAttribute(target, name, value) {
		switch (name) {
			case "className":
				pushStringAttribute(target, "class", value);
				break;
			case "tabIndex":
				pushStringAttribute(target, "tabindex", value);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				pushStringAttribute(target, name, value);
				break;
			case "style":
				pushStyleAttribute(target, value);
				break;
			case "src":
			case "href": if ("" === value) break;
			case "action":
			case "formAction":
				if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) break;
				value = sanitizeURL("" + value);
				target.push(attributeSeparator, name, attributeAssign, escapeTextForBrowser(value), attributeEnd);
				break;
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "ref": break;
			case "autoFocus":
			case "multiple":
			case "muted":
				pushBooleanAttribute(target, name.toLowerCase(), value);
				break;
			case "xlinkHref":
				if ("function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) break;
				value = sanitizeURL("" + value);
				target.push(attributeSeparator, "xlink:href", attributeAssign, escapeTextForBrowser(value), attributeEnd);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				"function" !== typeof value && "symbol" !== typeof value && target.push(attributeSeparator, name, attributeAssign, escapeTextForBrowser(value), attributeEnd);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				value && "function" !== typeof value && "symbol" !== typeof value && target.push(attributeSeparator, name, attributeEmptyString);
				break;
			case "capture":
			case "download":
				!0 === value ? target.push(attributeSeparator, name, attributeEmptyString) : !1 !== value && "function" !== typeof value && "symbol" !== typeof value && target.push(attributeSeparator, name, attributeAssign, escapeTextForBrowser(value), attributeEnd);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				"function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value && target.push(attributeSeparator, name, attributeAssign, escapeTextForBrowser(value), attributeEnd);
				break;
			case "rowSpan":
			case "start":
				"function" === typeof value || "symbol" === typeof value || isNaN(value) || target.push(attributeSeparator, name, attributeAssign, escapeTextForBrowser(value), attributeEnd);
				break;
			case "xlinkActuate":
				pushStringAttribute(target, "xlink:actuate", value);
				break;
			case "xlinkArcrole":
				pushStringAttribute(target, "xlink:arcrole", value);
				break;
			case "xlinkRole":
				pushStringAttribute(target, "xlink:role", value);
				break;
			case "xlinkShow":
				pushStringAttribute(target, "xlink:show", value);
				break;
			case "xlinkTitle":
				pushStringAttribute(target, "xlink:title", value);
				break;
			case "xlinkType":
				pushStringAttribute(target, "xlink:type", value);
				break;
			case "xmlBase":
				pushStringAttribute(target, "xml:base", value);
				break;
			case "xmlLang":
				pushStringAttribute(target, "xml:lang", value);
				break;
			case "xmlSpace":
				pushStringAttribute(target, "xml:space", value);
				break;
			default: if (!(2 < name.length) || "o" !== name[0] && "O" !== name[0] || "n" !== name[1] && "N" !== name[1]) {
				if (name = aliases.get(name) || name, isAttributeNameSafe(name)) {
					switch (typeof value) {
						case "function":
						case "symbol": return;
						case "boolean":
							var prefix$8 = name.toLowerCase().slice(0, 5);
							if ("data-" !== prefix$8 && "aria-" !== prefix$8) return;
					}
					target.push(attributeSeparator, name, attributeAssign, escapeTextForBrowser(value), attributeEnd);
				}
			}
		}
	}
	var endOfStartTag = stringToPrecomputedChunk(">"), endOfStartTagSelfClosing = stringToPrecomputedChunk("/>");
	function pushInnerHTML(target, innerHTML, children) {
		if (null != innerHTML) {
			if (null != children) throw Error("Can only set one of `children` or `props.dangerouslySetInnerHTML`.");
			if ("object" !== typeof innerHTML || !("__html" in innerHTML)) throw Error("`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information.");
			innerHTML = innerHTML.__html;
			null !== innerHTML && void 0 !== innerHTML && target.push("" + innerHTML);
		}
	}
	function flattenOptionChildren(children) {
		var content = "";
		React.Children.forEach(children, function(child) {
			null != child && (content += child);
		});
		return content;
	}
	var selectedMarkerAttribute = stringToPrecomputedChunk(" selected=\"\""), formReplayingRuntimeScript = stringToPrecomputedChunk("addEventListener(\"submit\",function(a){if(!a.defaultPrevented){var b=a.target,d=a.submitter,c=b.action,e=d;if(d){var f=d.getAttribute(\"formAction\");null!=f&&(c=f,e=null)}\"javascript:throw new Error('React form unexpectedly submitted.')\"===c&&(a.preventDefault(),a=new FormData(b,e),c=b.ownerDocument||b,(c.$$reactFormReplay=c.$$reactFormReplay||[]).push(b,d,a))}});");
	function injectFormReplayingRuntime(resumableState, renderState) {
		if (0 === (resumableState.instructions & 16)) {
			resumableState.instructions |= 16;
			var preamble = renderState.preamble, bootstrapChunks = renderState.bootstrapChunks;
			(preamble.htmlChunks || preamble.headChunks) && 0 === bootstrapChunks.length ? (bootstrapChunks.push(renderState.startInlineScript), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(endOfStartTag, formReplayingRuntimeScript, endInlineScript)) : bootstrapChunks.unshift(renderState.startInlineScript, endOfStartTag, formReplayingRuntimeScript, endInlineScript);
		}
	}
	var formStateMarkerIsMatching = stringToPrecomputedChunk("<!--F!-->"), formStateMarkerIsNotMatching = stringToPrecomputedChunk("<!--F-->");
	function pushLinkImpl(target, props) {
		target.push(startChunkForTag("link"));
		for (var propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
				case "dangerouslySetInnerHTML": throw Error("link is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");
				default: pushAttribute(target, propKey, propValue);
			}
		}
		target.push(endOfStartTagSelfClosing);
		return null;
	}
	var styleRegex = /(<\/|<)(s)(tyle)/gi;
	function styleReplacer(match, prefix, s, suffix) {
		return "" + prefix + ("s" === s ? "\\73 " : "\\53 ") + suffix;
	}
	function pushSelfClosing(target, props, tag, formatContext) {
		target.push(startChunkForTag(tag));
		for (var propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
				case "dangerouslySetInnerHTML": throw Error(tag + " is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");
				default: pushAttribute(target, propKey, propValue);
			}
		}
		pushViewTransitionAttributes(target, formatContext);
		target.push(endOfStartTagSelfClosing);
		return null;
	}
	function pushTitleImpl(target, props) {
		target.push(startChunkForTag("title"));
		var children = null, innerHTML = null, propKey;
		for (propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
					children = propValue;
					break;
				case "dangerouslySetInnerHTML":
					innerHTML = propValue;
					break;
				default: pushAttribute(target, propKey, propValue);
			}
		}
		target.push(endOfStartTag);
		props = Array.isArray(children) ? 2 > children.length ? children[0] : null : children;
		"function" !== typeof props && "symbol" !== typeof props && null !== props && void 0 !== props && target.push(escapeTextForBrowser("" + props));
		pushInnerHTML(target, innerHTML, children);
		target.push(endChunkForTag("title"));
		return null;
	}
	var headPreambleContributionChunk = stringToPrecomputedChunk("<!--head-->"), bodyPreambleContributionChunk = stringToPrecomputedChunk("<!--body-->"), htmlPreambleContributionChunk = stringToPrecomputedChunk("<!--html-->");
	function pushScriptImpl(target, props) {
		target.push(startChunkForTag("script"));
		var children = null, innerHTML = null, propKey;
		for (propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
					children = propValue;
					break;
				case "dangerouslySetInnerHTML":
					innerHTML = propValue;
					break;
				default: pushAttribute(target, propKey, propValue);
			}
		}
		target.push(endOfStartTag);
		pushInnerHTML(target, innerHTML, children);
		"string" === typeof children && target.push(("" + children).replace(scriptRegex, scriptReplacer));
		target.push(endChunkForTag("script"));
		return null;
	}
	function pushStartSingletonElement(target, props, tag, formatContext) {
		target.push(startChunkForTag(tag));
		var innerHTML = tag = null, propKey;
		for (propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
					tag = propValue;
					break;
				case "dangerouslySetInnerHTML":
					innerHTML = propValue;
					break;
				default: pushAttribute(target, propKey, propValue);
			}
		}
		pushViewTransitionAttributes(target, formatContext);
		target.push(endOfStartTag);
		pushInnerHTML(target, innerHTML, tag);
		return tag;
	}
	function pushStartGenericElement(target, props, tag, formatContext) {
		target.push(startChunkForTag(tag));
		var innerHTML = tag = null, propKey;
		for (propKey in props) if (hasOwnProperty.call(props, propKey)) {
			var propValue = props[propKey];
			if (null != propValue) switch (propKey) {
				case "children":
					tag = propValue;
					break;
				case "dangerouslySetInnerHTML":
					innerHTML = propValue;
					break;
				default: pushAttribute(target, propKey, propValue);
			}
		}
		pushViewTransitionAttributes(target, formatContext);
		target.push(endOfStartTag);
		pushInnerHTML(target, innerHTML, tag);
		return "string" === typeof tag ? (target.push(escapeTextForBrowser(tag)), null) : tag;
	}
	var leadingNewline = stringToPrecomputedChunk("\n"), VALID_TAG_REGEX = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, validatedTagCache = /* @__PURE__ */ new Map();
	function startChunkForTag(tag) {
		var tagStartChunk = validatedTagCache.get(tag);
		if (void 0 === tagStartChunk) {
			if (!VALID_TAG_REGEX.test(tag)) throw Error("Invalid tag: " + tag);
			tagStartChunk = stringToPrecomputedChunk("<" + tag);
			validatedTagCache.set(tag, tagStartChunk);
		}
		return tagStartChunk;
	}
	var doctypeChunk = stringToPrecomputedChunk("<!DOCTYPE html>");
	function pushStartInstance(target$jscomp$0, type, props, resumableState, renderState, preambleState, hoistableState, formatContext, textEmbedded) {
		switch (type) {
			case "div":
			case "span":
			case "svg":
			case "path": break;
			case "a":
				target$jscomp$0.push(startChunkForTag("a"));
				var children = null, innerHTML = null, propKey;
				for (propKey in props) if (hasOwnProperty.call(props, propKey)) {
					var propValue = props[propKey];
					if (null != propValue) switch (propKey) {
						case "children":
							children = propValue;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML = propValue;
							break;
						case "href":
							"" === propValue ? pushStringAttribute(target$jscomp$0, "href", "") : pushAttribute(target$jscomp$0, propKey, propValue);
							break;
						default: pushAttribute(target$jscomp$0, propKey, propValue);
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(endOfStartTag);
				pushInnerHTML(target$jscomp$0, innerHTML, children);
				if ("string" === typeof children) {
					target$jscomp$0.push(escapeTextForBrowser(children));
					var JSCompiler_inline_result = null;
				} else JSCompiler_inline_result = children;
				return JSCompiler_inline_result;
			case "g":
			case "p":
			case "li": break;
			case "select":
				target$jscomp$0.push(startChunkForTag("select"));
				var children$jscomp$0 = null, innerHTML$jscomp$0 = null, propKey$jscomp$0;
				for (propKey$jscomp$0 in props) if (hasOwnProperty.call(props, propKey$jscomp$0)) {
					var propValue$jscomp$0 = props[propKey$jscomp$0];
					if (null != propValue$jscomp$0) switch (propKey$jscomp$0) {
						case "children":
							children$jscomp$0 = propValue$jscomp$0;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$0 = propValue$jscomp$0;
							break;
						case "defaultValue":
						case "value": break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$0, propValue$jscomp$0);
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(endOfStartTag);
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$0, children$jscomp$0);
				return children$jscomp$0;
			case "option":
				var selectedValue = formatContext.selectedValue;
				target$jscomp$0.push(startChunkForTag("option"));
				var children$jscomp$1 = null, value = null, selected = null, innerHTML$jscomp$1 = null, propKey$jscomp$1;
				for (propKey$jscomp$1 in props) if (hasOwnProperty.call(props, propKey$jscomp$1)) {
					var propValue$jscomp$1 = props[propKey$jscomp$1];
					if (null != propValue$jscomp$1) switch (propKey$jscomp$1) {
						case "children":
							children$jscomp$1 = propValue$jscomp$1;
							break;
						case "selected":
							selected = propValue$jscomp$1;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$1 = propValue$jscomp$1;
							break;
						case "value": value = propValue$jscomp$1;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$1, propValue$jscomp$1);
					}
				}
				if (null != selectedValue) {
					var stringValue = null !== value ? "" + value : flattenOptionChildren(children$jscomp$1);
					if (isArrayImpl(selectedValue)) {
						for (var i = 0; i < selectedValue.length; i++) if ("" + selectedValue[i] === stringValue) {
							target$jscomp$0.push(selectedMarkerAttribute);
							break;
						}
					} else "" + selectedValue === stringValue && target$jscomp$0.push(selectedMarkerAttribute);
				} else selected && target$jscomp$0.push(selectedMarkerAttribute);
				target$jscomp$0.push(endOfStartTag);
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$1, children$jscomp$1);
				return children$jscomp$1;
			case "textarea":
				target$jscomp$0.push(startChunkForTag("textarea"));
				var value$jscomp$0 = null, defaultValue = null, children$jscomp$2 = null, propKey$jscomp$2;
				for (propKey$jscomp$2 in props) if (hasOwnProperty.call(props, propKey$jscomp$2)) {
					var propValue$jscomp$2 = props[propKey$jscomp$2];
					if (null != propValue$jscomp$2) switch (propKey$jscomp$2) {
						case "children":
							children$jscomp$2 = propValue$jscomp$2;
							break;
						case "value":
							value$jscomp$0 = propValue$jscomp$2;
							break;
						case "defaultValue":
							defaultValue = propValue$jscomp$2;
							break;
						case "dangerouslySetInnerHTML": throw Error("`dangerouslySetInnerHTML` does not make sense on <textarea>.");
						default: pushAttribute(target$jscomp$0, propKey$jscomp$2, propValue$jscomp$2);
					}
				}
				null === value$jscomp$0 && null !== defaultValue && (value$jscomp$0 = defaultValue);
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(endOfStartTag);
				if (null != children$jscomp$2) {
					if (null != value$jscomp$0) throw Error("If you supply `defaultValue` on a <textarea>, do not pass children.");
					if (isArrayImpl(children$jscomp$2)) {
						if (1 < children$jscomp$2.length) throw Error("<textarea> can only have at most one child.");
						value$jscomp$0 = "" + children$jscomp$2[0];
					}
					value$jscomp$0 = "" + children$jscomp$2;
				}
				"string" === typeof value$jscomp$0 && "\n" === value$jscomp$0[0] && target$jscomp$0.push(leadingNewline);
				null !== value$jscomp$0 && target$jscomp$0.push(escapeTextForBrowser("" + value$jscomp$0));
				return null;
			case "input":
				target$jscomp$0.push(startChunkForTag("input"));
				var name = null, formAction = null, formEncType = null, formMethod = null, formTarget = null, value$jscomp$1 = null, defaultValue$jscomp$0 = null, checked = null, defaultChecked = null, propKey$jscomp$3;
				for (propKey$jscomp$3 in props) if (hasOwnProperty.call(props, propKey$jscomp$3)) {
					var propValue$jscomp$3 = props[propKey$jscomp$3];
					if (null != propValue$jscomp$3) switch (propKey$jscomp$3) {
						case "children":
						case "dangerouslySetInnerHTML": throw Error("input is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");
						case "name":
							name = propValue$jscomp$3;
							break;
						case "formAction":
							formAction = propValue$jscomp$3;
							break;
						case "formEncType":
							formEncType = propValue$jscomp$3;
							break;
						case "formMethod":
							formMethod = propValue$jscomp$3;
							break;
						case "formTarget":
							formTarget = propValue$jscomp$3;
							break;
						case "defaultChecked":
							defaultChecked = propValue$jscomp$3;
							break;
						case "defaultValue":
							defaultValue$jscomp$0 = propValue$jscomp$3;
							break;
						case "checked":
							checked = propValue$jscomp$3;
							break;
						case "value":
							value$jscomp$1 = propValue$jscomp$3;
							break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$3, propValue$jscomp$3);
					}
				}
				var formData = pushFormActionAttribute(target$jscomp$0, resumableState, renderState, formAction, formEncType, formMethod, formTarget, name);
				null !== checked ? pushBooleanAttribute(target$jscomp$0, "checked", checked) : null !== defaultChecked && pushBooleanAttribute(target$jscomp$0, "checked", defaultChecked);
				null !== value$jscomp$1 ? pushAttribute(target$jscomp$0, "value", value$jscomp$1) : null !== defaultValue$jscomp$0 && pushAttribute(target$jscomp$0, "value", defaultValue$jscomp$0);
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(endOfStartTagSelfClosing);
				formData?.forEach(pushAdditionalFormField, target$jscomp$0);
				return null;
			case "button":
				target$jscomp$0.push(startChunkForTag("button"));
				var children$jscomp$3 = null, innerHTML$jscomp$2 = null, name$jscomp$0 = null, formAction$jscomp$0 = null, formEncType$jscomp$0 = null, formMethod$jscomp$0 = null, formTarget$jscomp$0 = null, propKey$jscomp$4;
				for (propKey$jscomp$4 in props) if (hasOwnProperty.call(props, propKey$jscomp$4)) {
					var propValue$jscomp$4 = props[propKey$jscomp$4];
					if (null != propValue$jscomp$4) switch (propKey$jscomp$4) {
						case "children":
							children$jscomp$3 = propValue$jscomp$4;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$2 = propValue$jscomp$4;
							break;
						case "name":
							name$jscomp$0 = propValue$jscomp$4;
							break;
						case "formAction":
							formAction$jscomp$0 = propValue$jscomp$4;
							break;
						case "formEncType":
							formEncType$jscomp$0 = propValue$jscomp$4;
							break;
						case "formMethod":
							formMethod$jscomp$0 = propValue$jscomp$4;
							break;
						case "formTarget":
							formTarget$jscomp$0 = propValue$jscomp$4;
							break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$4, propValue$jscomp$4);
					}
				}
				var formData$jscomp$0 = pushFormActionAttribute(target$jscomp$0, resumableState, renderState, formAction$jscomp$0, formEncType$jscomp$0, formMethod$jscomp$0, formTarget$jscomp$0, name$jscomp$0);
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(endOfStartTag);
				formData$jscomp$0?.forEach(pushAdditionalFormField, target$jscomp$0);
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$2, children$jscomp$3);
				if ("string" === typeof children$jscomp$3) {
					target$jscomp$0.push(escapeTextForBrowser(children$jscomp$3));
					var JSCompiler_inline_result$jscomp$0 = null;
				} else JSCompiler_inline_result$jscomp$0 = children$jscomp$3;
				return JSCompiler_inline_result$jscomp$0;
			case "form":
				target$jscomp$0.push(startChunkForTag("form"));
				var children$jscomp$4 = null, innerHTML$jscomp$3 = null, formAction$jscomp$1 = null, formEncType$jscomp$1 = null, formMethod$jscomp$1 = null, formTarget$jscomp$1 = null, propKey$jscomp$5;
				for (propKey$jscomp$5 in props) if (hasOwnProperty.call(props, propKey$jscomp$5)) {
					var propValue$jscomp$5 = props[propKey$jscomp$5];
					if (null != propValue$jscomp$5) switch (propKey$jscomp$5) {
						case "children":
							children$jscomp$4 = propValue$jscomp$5;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$3 = propValue$jscomp$5;
							break;
						case "action":
							formAction$jscomp$1 = propValue$jscomp$5;
							break;
						case "encType":
							formEncType$jscomp$1 = propValue$jscomp$5;
							break;
						case "method":
							formMethod$jscomp$1 = propValue$jscomp$5;
							break;
						case "target":
							formTarget$jscomp$1 = propValue$jscomp$5;
							break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$5, propValue$jscomp$5);
					}
				}
				var formData$jscomp$1 = null, formActionName = null;
				if ("function" === typeof formAction$jscomp$1) {
					var customFields = getCustomFormFields(resumableState, formAction$jscomp$1);
					null !== customFields ? (formAction$jscomp$1 = customFields.action || "", formEncType$jscomp$1 = customFields.encType, formMethod$jscomp$1 = customFields.method, formTarget$jscomp$1 = customFields.target, formData$jscomp$1 = customFields.data, formActionName = customFields.name) : (target$jscomp$0.push(attributeSeparator, "action", attributeAssign, actionJavaScriptURL, attributeEnd), formTarget$jscomp$1 = formMethod$jscomp$1 = formEncType$jscomp$1 = formAction$jscomp$1 = null, injectFormReplayingRuntime(resumableState, renderState));
				}
				null != formAction$jscomp$1 && pushAttribute(target$jscomp$0, "action", formAction$jscomp$1);
				null != formEncType$jscomp$1 && pushAttribute(target$jscomp$0, "encType", formEncType$jscomp$1);
				null != formMethod$jscomp$1 && pushAttribute(target$jscomp$0, "method", formMethod$jscomp$1);
				null != formTarget$jscomp$1 && pushAttribute(target$jscomp$0, "target", formTarget$jscomp$1);
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(endOfStartTag);
				null !== formActionName && (target$jscomp$0.push(startHiddenInputChunk), pushStringAttribute(target$jscomp$0, "name", formActionName), target$jscomp$0.push(endOfStartTagSelfClosing), formData$jscomp$1?.forEach(pushAdditionalFormField, target$jscomp$0));
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$3, children$jscomp$4);
				if ("string" === typeof children$jscomp$4) {
					target$jscomp$0.push(escapeTextForBrowser(children$jscomp$4));
					var JSCompiler_inline_result$jscomp$1 = null;
				} else JSCompiler_inline_result$jscomp$1 = children$jscomp$4;
				return JSCompiler_inline_result$jscomp$1;
			case "menuitem":
				target$jscomp$0.push(startChunkForTag("menuitem"));
				for (var propKey$jscomp$6 in props) if (hasOwnProperty.call(props, propKey$jscomp$6)) {
					var propValue$jscomp$6 = props[propKey$jscomp$6];
					if (null != propValue$jscomp$6) switch (propKey$jscomp$6) {
						case "children":
						case "dangerouslySetInnerHTML": throw Error("menuitems cannot have `children` nor `dangerouslySetInnerHTML`.");
						default: pushAttribute(target$jscomp$0, propKey$jscomp$6, propValue$jscomp$6);
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(endOfStartTag);
				return null;
			case "object":
				target$jscomp$0.push(startChunkForTag("object"));
				var children$jscomp$5 = null, innerHTML$jscomp$4 = null, propKey$jscomp$7;
				for (propKey$jscomp$7 in props) if (hasOwnProperty.call(props, propKey$jscomp$7)) {
					var propValue$jscomp$7 = props[propKey$jscomp$7];
					if (null != propValue$jscomp$7) switch (propKey$jscomp$7) {
						case "children":
							children$jscomp$5 = propValue$jscomp$7;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$4 = propValue$jscomp$7;
							break;
						case "data":
							var sanitizedValue = sanitizeURL("" + propValue$jscomp$7);
							if ("" === sanitizedValue) break;
							target$jscomp$0.push(attributeSeparator, "data", attributeAssign, escapeTextForBrowser(sanitizedValue), attributeEnd);
							break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$7, propValue$jscomp$7);
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(endOfStartTag);
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$4, children$jscomp$5);
				if ("string" === typeof children$jscomp$5) {
					target$jscomp$0.push(escapeTextForBrowser(children$jscomp$5));
					var JSCompiler_inline_result$jscomp$2 = null;
				} else JSCompiler_inline_result$jscomp$2 = children$jscomp$5;
				return JSCompiler_inline_result$jscomp$2;
			case "title":
				var noscriptTagInScope = formatContext.tagScope & 1, isFallback = formatContext.tagScope & 4;
				if (4 === formatContext.insertionMode || noscriptTagInScope || null != props.itemProp) var JSCompiler_inline_result$jscomp$3 = pushTitleImpl(target$jscomp$0, props);
				else isFallback ? JSCompiler_inline_result$jscomp$3 = null : (pushTitleImpl(renderState.hoistableChunks, props), JSCompiler_inline_result$jscomp$3 = void 0);
				return JSCompiler_inline_result$jscomp$3;
			case "link":
				var noscriptTagInScope$jscomp$0 = formatContext.tagScope & 1, isFallback$jscomp$0 = formatContext.tagScope & 4, rel = props.rel, href = props.href, precedence = props.precedence;
				if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$0 || null != props.itemProp || "string" !== typeof rel || "string" !== typeof href || "" === href) {
					pushLinkImpl(target$jscomp$0, props);
					var JSCompiler_inline_result$jscomp$4 = null;
				} else if ("stylesheet" === props.rel) if ("string" !== typeof precedence || null != props.disabled || props.onLoad || props.onError) JSCompiler_inline_result$jscomp$4 = pushLinkImpl(target$jscomp$0, props);
				else {
					var styleQueue = renderState.styles.get(precedence), resourceState = resumableState.styleResources.hasOwnProperty(href) ? resumableState.styleResources[href] : void 0;
					if (null !== resourceState) {
						resumableState.styleResources[href] = null;
						styleQueue || (styleQueue = {
							precedence: escapeTextForBrowser(precedence),
							rules: [],
							hrefs: [],
							sheets: /* @__PURE__ */ new Map()
						}, renderState.styles.set(precedence, styleQueue));
						var resource = {
							state: 0,
							props: assign({}, props, {
								"data-precedence": props.precedence,
								precedence: null
							})
						};
						if (resourceState) {
							2 === resourceState.length && adoptPreloadCredentials(resource.props, resourceState);
							var preloadResource = renderState.preloads.stylesheets.get(href);
							preloadResource && 0 < preloadResource.length ? preloadResource.length = 0 : resource.state = 1;
						}
						styleQueue.sheets.set(href, resource);
						hoistableState && hoistableState.stylesheets.add(resource);
					} else if (styleQueue) {
						var resource$9 = styleQueue.sheets.get(href);
						resource$9 && hoistableState && hoistableState.stylesheets.add(resource$9);
					}
					textEmbedded && target$jscomp$0.push(textSeparator);
					JSCompiler_inline_result$jscomp$4 = null;
				}
				else props.onLoad || props.onError ? JSCompiler_inline_result$jscomp$4 = pushLinkImpl(target$jscomp$0, props) : (textEmbedded && target$jscomp$0.push(textSeparator), JSCompiler_inline_result$jscomp$4 = isFallback$jscomp$0 ? null : pushLinkImpl(renderState.hoistableChunks, props));
				return JSCompiler_inline_result$jscomp$4;
			case "script":
				var noscriptTagInScope$jscomp$1 = formatContext.tagScope & 1, asyncProp = props.async;
				if ("string" !== typeof props.src || !props.src || !asyncProp || "function" === typeof asyncProp || "symbol" === typeof asyncProp || props.onLoad || props.onError || 4 === formatContext.insertionMode || noscriptTagInScope$jscomp$1 || null != props.itemProp) var JSCompiler_inline_result$jscomp$5 = pushScriptImpl(target$jscomp$0, props);
				else {
					var key = props.src;
					if ("module" === props.type) {
						var resources = resumableState.moduleScriptResources;
						var preloads = renderState.preloads.moduleScripts;
					} else resources = resumableState.scriptResources, preloads = renderState.preloads.scripts;
					var resourceState$jscomp$0 = resources.hasOwnProperty(key) ? resources[key] : void 0;
					if (null !== resourceState$jscomp$0) {
						resources[key] = null;
						var scriptProps = props;
						if (resourceState$jscomp$0) {
							2 === resourceState$jscomp$0.length && (scriptProps = assign({}, props), adoptPreloadCredentials(scriptProps, resourceState$jscomp$0));
							var preloadResource$jscomp$0 = preloads.get(key);
							preloadResource$jscomp$0 && (preloadResource$jscomp$0.length = 0);
						}
						var resource$jscomp$0 = [];
						renderState.scripts.add(resource$jscomp$0);
						pushScriptImpl(resource$jscomp$0, scriptProps);
					}
					textEmbedded && target$jscomp$0.push(textSeparator);
					JSCompiler_inline_result$jscomp$5 = null;
				}
				return JSCompiler_inline_result$jscomp$5;
			case "style":
				var noscriptTagInScope$jscomp$2 = formatContext.tagScope & 1, precedence$jscomp$0 = props.precedence, href$jscomp$0 = props.href, nonce = props.nonce;
				if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$2 || null != props.itemProp || "string" !== typeof precedence$jscomp$0 || "string" !== typeof href$jscomp$0 || "" === href$jscomp$0) {
					target$jscomp$0.push(startChunkForTag("style"));
					var children$jscomp$6 = null, innerHTML$jscomp$5 = null, propKey$jscomp$8;
					for (propKey$jscomp$8 in props) if (hasOwnProperty.call(props, propKey$jscomp$8)) {
						var propValue$jscomp$8 = props[propKey$jscomp$8];
						if (null != propValue$jscomp$8) switch (propKey$jscomp$8) {
							case "children":
								children$jscomp$6 = propValue$jscomp$8;
								break;
							case "dangerouslySetInnerHTML":
								innerHTML$jscomp$5 = propValue$jscomp$8;
								break;
							default: pushAttribute(target$jscomp$0, propKey$jscomp$8, propValue$jscomp$8);
						}
					}
					target$jscomp$0.push(endOfStartTag);
					var child = Array.isArray(children$jscomp$6) ? 2 > children$jscomp$6.length ? children$jscomp$6[0] : null : children$jscomp$6;
					"function" !== typeof child && "symbol" !== typeof child && null !== child && void 0 !== child && target$jscomp$0.push(("" + child).replace(styleRegex, styleReplacer));
					pushInnerHTML(target$jscomp$0, innerHTML$jscomp$5, children$jscomp$6);
					target$jscomp$0.push(endChunkForTag("style"));
					var JSCompiler_inline_result$jscomp$6 = null;
				} else {
					var styleQueue$jscomp$0 = renderState.styles.get(precedence$jscomp$0);
					if (null !== (resumableState.styleResources.hasOwnProperty(href$jscomp$0) ? resumableState.styleResources[href$jscomp$0] : void 0)) {
						resumableState.styleResources[href$jscomp$0] = null;
						styleQueue$jscomp$0 || (styleQueue$jscomp$0 = {
							precedence: escapeTextForBrowser(precedence$jscomp$0),
							rules: [],
							hrefs: [],
							sheets: /* @__PURE__ */ new Map()
						}, renderState.styles.set(precedence$jscomp$0, styleQueue$jscomp$0));
						var nonceStyle = renderState.nonce.style;
						if (!nonceStyle || nonceStyle === nonce) {
							styleQueue$jscomp$0.hrefs.push(escapeTextForBrowser(href$jscomp$0));
							var target = styleQueue$jscomp$0.rules, children$jscomp$7 = null, innerHTML$jscomp$6 = null, propKey$jscomp$9;
							for (propKey$jscomp$9 in props) if (hasOwnProperty.call(props, propKey$jscomp$9)) {
								var propValue$jscomp$9 = props[propKey$jscomp$9];
								if (null != propValue$jscomp$9) switch (propKey$jscomp$9) {
									case "children":
										children$jscomp$7 = propValue$jscomp$9;
										break;
									case "dangerouslySetInnerHTML": innerHTML$jscomp$6 = propValue$jscomp$9;
								}
							}
							var child$jscomp$0 = Array.isArray(children$jscomp$7) ? 2 > children$jscomp$7.length ? children$jscomp$7[0] : null : children$jscomp$7;
							"function" !== typeof child$jscomp$0 && "symbol" !== typeof child$jscomp$0 && null !== child$jscomp$0 && void 0 !== child$jscomp$0 && target.push(("" + child$jscomp$0).replace(styleRegex, styleReplacer));
							pushInnerHTML(target, innerHTML$jscomp$6, children$jscomp$7);
						}
					}
					styleQueue$jscomp$0 && hoistableState && hoistableState.styles.add(styleQueue$jscomp$0);
					textEmbedded && target$jscomp$0.push(textSeparator);
					JSCompiler_inline_result$jscomp$6 = void 0;
				}
				return JSCompiler_inline_result$jscomp$6;
			case "meta":
				var noscriptTagInScope$jscomp$3 = formatContext.tagScope & 1, isFallback$jscomp$1 = formatContext.tagScope & 4;
				if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$3 || null != props.itemProp) var JSCompiler_inline_result$jscomp$7 = pushSelfClosing(target$jscomp$0, props, "meta", formatContext);
				else textEmbedded && target$jscomp$0.push(textSeparator), JSCompiler_inline_result$jscomp$7 = isFallback$jscomp$1 ? null : "string" === typeof props.charSet ? pushSelfClosing(renderState.charsetChunks, props, "meta", formatContext) : "viewport" === props.name ? pushSelfClosing(renderState.viewportChunks, props, "meta", formatContext) : pushSelfClosing(renderState.hoistableChunks, props, "meta", formatContext);
				return JSCompiler_inline_result$jscomp$7;
			case "listing":
			case "pre":
				target$jscomp$0.push(startChunkForTag(type));
				var children$jscomp$8 = null, innerHTML$jscomp$7 = null, propKey$jscomp$10;
				for (propKey$jscomp$10 in props) if (hasOwnProperty.call(props, propKey$jscomp$10)) {
					var propValue$jscomp$10 = props[propKey$jscomp$10];
					if (null != propValue$jscomp$10) switch (propKey$jscomp$10) {
						case "children":
							children$jscomp$8 = propValue$jscomp$10;
							break;
						case "dangerouslySetInnerHTML":
							innerHTML$jscomp$7 = propValue$jscomp$10;
							break;
						default: pushAttribute(target$jscomp$0, propKey$jscomp$10, propValue$jscomp$10);
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(endOfStartTag);
				if (null != innerHTML$jscomp$7) {
					if (null != children$jscomp$8) throw Error("Can only set one of `children` or `props.dangerouslySetInnerHTML`.");
					if ("object" !== typeof innerHTML$jscomp$7 || !("__html" in innerHTML$jscomp$7)) throw Error("`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information.");
					var html = innerHTML$jscomp$7.__html;
					null !== html && void 0 !== html && ("string" === typeof html && 0 < html.length && "\n" === html[0] ? target$jscomp$0.push(leadingNewline, html) : target$jscomp$0.push("" + html));
				}
				"string" === typeof children$jscomp$8 && "\n" === children$jscomp$8[0] && target$jscomp$0.push(leadingNewline);
				return children$jscomp$8;
			case "img":
				var pictureOrNoScriptTagInScope = formatContext.tagScope & 3, src = props.src, srcSet = props.srcSet;
				if (!("lazy" === props.loading || !src && !srcSet || "string" !== typeof src && null != src || "string" !== typeof srcSet && null != srcSet || "low" === props.fetchPriority || pictureOrNoScriptTagInScope) && ("string" !== typeof src || ":" !== src[4] || "d" !== src[0] && "D" !== src[0] || "a" !== src[1] && "A" !== src[1] || "t" !== src[2] && "T" !== src[2] || "a" !== src[3] && "A" !== src[3]) && ("string" !== typeof srcSet || ":" !== srcSet[4] || "d" !== srcSet[0] && "D" !== srcSet[0] || "a" !== srcSet[1] && "A" !== srcSet[1] || "t" !== srcSet[2] && "T" !== srcSet[2] || "a" !== srcSet[3] && "A" !== srcSet[3])) {
					null !== hoistableState && formatContext.tagScope & 64 && (hoistableState.suspenseyImages = !0);
					var sizes = "string" === typeof props.sizes ? props.sizes : void 0, key$jscomp$0 = srcSet ? srcSet + "\n" + (sizes || "") : src, promotablePreloads = renderState.preloads.images, resource$jscomp$1 = promotablePreloads.get(key$jscomp$0);
					if (resource$jscomp$1) {
						if ("high" === props.fetchPriority || 10 > renderState.highImagePreloads.size) promotablePreloads.delete(key$jscomp$0), renderState.highImagePreloads.add(resource$jscomp$1);
					} else if (!resumableState.imageResources.hasOwnProperty(key$jscomp$0)) {
						resumableState.imageResources[key$jscomp$0] = PRELOAD_NO_CREDS;
						var input = props.crossOrigin;
						var JSCompiler_inline_result$jscomp$8 = "string" === typeof input ? "use-credentials" === input ? input : "" : void 0;
						var headers = renderState.headers, header;
						headers && 0 < headers.remainingCapacity && "string" !== typeof props.srcSet && ("high" === props.fetchPriority || 500 > headers.highImagePreloads.length) && (header = getPreloadAsHeader(src, "image", {
							imageSrcSet: props.srcSet,
							imageSizes: props.sizes,
							crossOrigin: JSCompiler_inline_result$jscomp$8,
							integrity: props.integrity,
							nonce: props.nonce,
							type: props.type,
							fetchPriority: props.fetchPriority,
							referrerPolicy: props.referrerPolicy
						}), 0 <= (headers.remainingCapacity -= header.length + 2)) ? (renderState.resets.image[key$jscomp$0] = PRELOAD_NO_CREDS, headers.highImagePreloads && (headers.highImagePreloads += ", "), headers.highImagePreloads += header) : (resource$jscomp$1 = [], pushLinkImpl(resource$jscomp$1, {
							rel: "preload",
							as: "image",
							href: srcSet ? void 0 : src,
							imageSrcSet: srcSet,
							imageSizes: sizes,
							crossOrigin: JSCompiler_inline_result$jscomp$8,
							integrity: props.integrity,
							type: props.type,
							fetchPriority: props.fetchPriority,
							referrerPolicy: props.referrerPolicy
						}), "high" === props.fetchPriority || 10 > renderState.highImagePreloads.size ? renderState.highImagePreloads.add(resource$jscomp$1) : (renderState.bulkPreloads.add(resource$jscomp$1), promotablePreloads.set(key$jscomp$0, resource$jscomp$1)));
					}
				}
				return pushSelfClosing(target$jscomp$0, props, "img", formatContext);
			case "base":
			case "area":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "param":
			case "source":
			case "track":
			case "wbr": return pushSelfClosing(target$jscomp$0, props, type, formatContext);
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": break;
			case "head":
				if (2 > formatContext.insertionMode) {
					var preamble = preambleState || renderState.preamble;
					if (preamble.headChunks) throw Error("The `<head>` tag may only be rendered once.");
					null !== preambleState && target$jscomp$0.push(headPreambleContributionChunk);
					preamble.headChunks = [];
					var JSCompiler_inline_result$jscomp$9 = pushStartSingletonElement(preamble.headChunks, props, "head", formatContext);
				} else JSCompiler_inline_result$jscomp$9 = pushStartGenericElement(target$jscomp$0, props, "head", formatContext);
				return JSCompiler_inline_result$jscomp$9;
			case "body":
				if (2 > formatContext.insertionMode) {
					var preamble$jscomp$0 = preambleState || renderState.preamble;
					if (preamble$jscomp$0.bodyChunks) throw Error("The `<body>` tag may only be rendered once.");
					null !== preambleState && target$jscomp$0.push(bodyPreambleContributionChunk);
					preamble$jscomp$0.bodyChunks = [];
					var JSCompiler_inline_result$jscomp$10 = pushStartSingletonElement(preamble$jscomp$0.bodyChunks, props, "body", formatContext);
				} else JSCompiler_inline_result$jscomp$10 = pushStartGenericElement(target$jscomp$0, props, "body", formatContext);
				return JSCompiler_inline_result$jscomp$10;
			case "html":
				if (0 === formatContext.insertionMode) {
					var preamble$jscomp$1 = preambleState || renderState.preamble;
					if (preamble$jscomp$1.htmlChunks) throw Error("The `<html>` tag may only be rendered once.");
					null !== preambleState && target$jscomp$0.push(htmlPreambleContributionChunk);
					preamble$jscomp$1.htmlChunks = [doctypeChunk];
					var JSCompiler_inline_result$jscomp$11 = pushStartSingletonElement(preamble$jscomp$1.htmlChunks, props, "html", formatContext);
				} else JSCompiler_inline_result$jscomp$11 = pushStartGenericElement(target$jscomp$0, props, "html", formatContext);
				return JSCompiler_inline_result$jscomp$11;
			default: if (-1 !== type.indexOf("-")) {
				target$jscomp$0.push(startChunkForTag(type));
				var children$jscomp$9 = null, innerHTML$jscomp$8 = null, propKey$jscomp$11;
				for (propKey$jscomp$11 in props) if (hasOwnProperty.call(props, propKey$jscomp$11)) {
					var propValue$jscomp$11 = props[propKey$jscomp$11];
					if (null != propValue$jscomp$11) {
						var attributeName = propKey$jscomp$11;
						switch (propKey$jscomp$11) {
							case "children":
								children$jscomp$9 = propValue$jscomp$11;
								break;
							case "dangerouslySetInnerHTML":
								innerHTML$jscomp$8 = propValue$jscomp$11;
								break;
							case "style":
								pushStyleAttribute(target$jscomp$0, propValue$jscomp$11);
								break;
							case "suppressContentEditableWarning":
							case "suppressHydrationWarning":
							case "ref": break;
							case "className": attributeName = "class";
							default: if (isAttributeNameSafe(propKey$jscomp$11) && "function" !== typeof propValue$jscomp$11 && "symbol" !== typeof propValue$jscomp$11 && !1 !== propValue$jscomp$11) {
								if (!0 === propValue$jscomp$11) propValue$jscomp$11 = "";
								else if ("object" === typeof propValue$jscomp$11) continue;
								target$jscomp$0.push(attributeSeparator, attributeName, attributeAssign, escapeTextForBrowser(propValue$jscomp$11), attributeEnd);
							}
						}
					}
				}
				pushViewTransitionAttributes(target$jscomp$0, formatContext);
				target$jscomp$0.push(endOfStartTag);
				pushInnerHTML(target$jscomp$0, innerHTML$jscomp$8, children$jscomp$9);
				return children$jscomp$9;
			}
		}
		return pushStartGenericElement(target$jscomp$0, props, type, formatContext);
	}
	var endTagCache = /* @__PURE__ */ new Map();
	function endChunkForTag(tag) {
		var chunk = endTagCache.get(tag);
		void 0 === chunk && (chunk = stringToPrecomputedChunk("</" + tag + ">"), endTagCache.set(tag, chunk));
		return chunk;
	}
	function hoistPreambleState(renderState, preambleState) {
		renderState = renderState.preamble;
		null === renderState.htmlChunks && preambleState.htmlChunks && (renderState.htmlChunks = preambleState.htmlChunks);
		null === renderState.headChunks && preambleState.headChunks && (renderState.headChunks = preambleState.headChunks);
		null === renderState.bodyChunks && preambleState.bodyChunks && (renderState.bodyChunks = preambleState.bodyChunks);
	}
	function writeBootstrap(destination, renderState) {
		renderState = renderState.bootstrapChunks;
		for (var i = 0; i < renderState.length - 1; i++) writeChunk(destination, renderState[i]);
		return i < renderState.length ? (i = renderState[i], renderState.length = 0, writeChunkAndReturn(destination, i)) : !0;
	}
	var shellTimeRuntimeScript = stringToPrecomputedChunk("requestAnimationFrame(function(){$RT=performance.now()});"), placeholder1 = stringToPrecomputedChunk("<template id=\""), placeholder2 = stringToPrecomputedChunk("\"></template>"), startActivityBoundary = stringToPrecomputedChunk("<!--&-->"), endActivityBoundary = stringToPrecomputedChunk("<!--/&-->"), startCompletedSuspenseBoundary = stringToPrecomputedChunk("<!--$-->"), startPendingSuspenseBoundary1 = stringToPrecomputedChunk("<!--$?--><template id=\""), startPendingSuspenseBoundary2 = stringToPrecomputedChunk("\"></template>"), startClientRenderedSuspenseBoundary = stringToPrecomputedChunk("<!--$!-->"), endSuspenseBoundary = stringToPrecomputedChunk("<!--/$-->"), clientRenderedSuspenseBoundaryError1 = stringToPrecomputedChunk("<template"), clientRenderedSuspenseBoundaryErrorAttrInterstitial = stringToPrecomputedChunk("\""), clientRenderedSuspenseBoundaryError1A = stringToPrecomputedChunk(" data-dgst=\"");
	stringToPrecomputedChunk(" data-msg=\"");
	stringToPrecomputedChunk(" data-stck=\"");
	stringToPrecomputedChunk(" data-cstck=\"");
	var clientRenderedSuspenseBoundaryError2 = stringToPrecomputedChunk("></template>");
	function writeStartPendingSuspenseBoundary(destination, renderState, id) {
		writeChunk(destination, startPendingSuspenseBoundary1);
		if (null === id) throw Error("An ID must have been assigned before we can complete the boundary.");
		writeChunk(destination, renderState.boundaryPrefix);
		writeChunk(destination, id.toString(16));
		return writeChunkAndReturn(destination, startPendingSuspenseBoundary2);
	}
	var startSegmentHTML = stringToPrecomputedChunk("<div hidden id=\""), startSegmentHTML2 = stringToPrecomputedChunk("\">"), endSegmentHTML = stringToPrecomputedChunk("</div>"), startSegmentSVG = stringToPrecomputedChunk("<svg aria-hidden=\"true\" style=\"display:none\" id=\""), startSegmentSVG2 = stringToPrecomputedChunk("\">"), endSegmentSVG = stringToPrecomputedChunk("</svg>"), startSegmentMathML = stringToPrecomputedChunk("<math aria-hidden=\"true\" style=\"display:none\" id=\""), startSegmentMathML2 = stringToPrecomputedChunk("\">"), endSegmentMathML = stringToPrecomputedChunk("</math>"), startSegmentTable = stringToPrecomputedChunk("<table hidden id=\""), startSegmentTable2 = stringToPrecomputedChunk("\">"), endSegmentTable = stringToPrecomputedChunk("</table>"), startSegmentTableBody = stringToPrecomputedChunk("<table hidden><tbody id=\""), startSegmentTableBody2 = stringToPrecomputedChunk("\">"), endSegmentTableBody = stringToPrecomputedChunk("</tbody></table>"), startSegmentTableRow = stringToPrecomputedChunk("<table hidden><tr id=\""), startSegmentTableRow2 = stringToPrecomputedChunk("\">"), endSegmentTableRow = stringToPrecomputedChunk("</tr></table>"), startSegmentColGroup = stringToPrecomputedChunk("<table hidden><colgroup id=\""), startSegmentColGroup2 = stringToPrecomputedChunk("\">"), endSegmentColGroup = stringToPrecomputedChunk("</colgroup></table>");
	function writeStartSegment(destination, renderState, formatContext, id) {
		switch (formatContext.insertionMode) {
			case 0:
			case 1:
			case 3:
			case 2: return writeChunk(destination, startSegmentHTML), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentHTML2);
			case 4: return writeChunk(destination, startSegmentSVG), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentSVG2);
			case 5: return writeChunk(destination, startSegmentMathML), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentMathML2);
			case 6: return writeChunk(destination, startSegmentTable), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentTable2);
			case 7: return writeChunk(destination, startSegmentTableBody), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentTableBody2);
			case 8: return writeChunk(destination, startSegmentTableRow), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentTableRow2);
			case 9: return writeChunk(destination, startSegmentColGroup), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentColGroup2);
			default: throw Error("Unknown insertion mode. This is a bug in React.");
		}
	}
	function writeEndSegment(destination, formatContext) {
		switch (formatContext.insertionMode) {
			case 0:
			case 1:
			case 3:
			case 2: return writeChunkAndReturn(destination, endSegmentHTML);
			case 4: return writeChunkAndReturn(destination, endSegmentSVG);
			case 5: return writeChunkAndReturn(destination, endSegmentMathML);
			case 6: return writeChunkAndReturn(destination, endSegmentTable);
			case 7: return writeChunkAndReturn(destination, endSegmentTableBody);
			case 8: return writeChunkAndReturn(destination, endSegmentTableRow);
			case 9: return writeChunkAndReturn(destination, endSegmentColGroup);
			default: throw Error("Unknown insertion mode. This is a bug in React.");
		}
	}
	var completeSegmentScript1Full = stringToPrecomputedChunk("$RS=function(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS(\""), completeSegmentScript1Partial = stringToPrecomputedChunk("$RS(\""), completeSegmentScript2 = stringToPrecomputedChunk("\",\""), completeSegmentScriptEnd = stringToPrecomputedChunk("\")<\/script>");
	stringToPrecomputedChunk("<template data-rsi=\"\" data-sid=\"");
	stringToPrecomputedChunk("\" data-pid=\"");
	var completeBoundaryScriptFunctionOnly = stringToPrecomputedChunk("$RB=[];$RV=function(a){$RT=performance.now();for(var b=0;b<a.length;b+=2){var c=a[b],e=a[b+1];null!==e.parentNode&&e.parentNode.removeChild(e);var f=c.parentNode;if(f){var g=c.previousSibling,h=0;do{if(c&&8===c.nodeType){var d=c.data;if(\"/$\"===d||\"/&\"===d)if(0===h)break;else h--;else\"$\"!==d&&\"$?\"!==d&&\"$~\"!==d&&\"$!\"!==d&&\"&\"!==d||h++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;e.firstChild;)f.insertBefore(e.firstChild,c);g.data=\"$\";g._reactRetry&&requestAnimationFrame(g._reactRetry)}}a.length=0};\n$RC=function(a,b){if(b=document.getElementById(b))(a=document.getElementById(a))?(a.previousSibling.data=\"$~\",$RB.push(a,b),2===$RB.length&&(\"number\"!==typeof $RT?requestAnimationFrame($RV.bind(null,$RB)):(a=performance.now(),setTimeout($RV.bind(null,$RB),2300>a&&2E3<a?2300-a:$RT+300-a)))):b.parentNode.removeChild(b)};"), completeBoundaryScript1Partial = stringToPrecomputedChunk("$RC(\""), completeBoundaryWithStylesScript1FullPartial = stringToPrecomputedChunk("$RM=new Map;$RR=function(n,w,p){function u(q){this._p=null;q()}for(var r=new Map,t=document,h,b,e=t.querySelectorAll(\"link[data-precedence],style[data-precedence]\"),v=[],k=0;b=e[k++];)\"not all\"===b.getAttribute(\"media\")?v.push(b):(\"LINK\"===b.tagName&&$RM.set(b.getAttribute(\"href\"),b),r.set(b.dataset.precedence,h=b));e=0;b=[];var l,a;for(k=!0;;){if(k){var f=p[e++];if(!f){k=!1;e=0;continue}var c=!1,m=0;var d=f[m++];if(a=$RM.get(d)){var g=a._p;c=!0}else{a=t.createElement(\"link\");a.href=d;a.rel=\n\"stylesheet\";for(a.dataset.precedence=l=f[m++];g=f[m++];)a.setAttribute(g,f[m++]);g=a._p=new Promise(function(q,x){a.onload=u.bind(a,q);a.onerror=u.bind(a,x)});$RM.set(d,a)}d=a.getAttribute(\"media\");!g||d&&!matchMedia(d).matches||b.push(g);if(c)continue}else{a=v[e++];if(!a)break;l=a.getAttribute(\"data-precedence\");a.removeAttribute(\"media\")}c=r.get(l)||h;c===h&&(h=a);r.set(l,a);c?c.parentNode.insertBefore(a,c.nextSibling):(c=t.head,c.insertBefore(a,c.firstChild))}if(p=document.getElementById(n))p.previousSibling.data=\n\"$~\";Promise.all(b).then($RC.bind(null,n,w),$RX.bind(null,n,\"CSS failed to load\"))};$RR(\""), completeBoundaryWithStylesScript1Partial = stringToPrecomputedChunk("$RR(\""), completeBoundaryScript2 = stringToPrecomputedChunk("\",\""), completeBoundaryScript3a = stringToPrecomputedChunk("\","), completeBoundaryScript3b = stringToPrecomputedChunk("\""), completeBoundaryScriptEnd = stringToPrecomputedChunk(")<\/script>");
	stringToPrecomputedChunk("<template data-rci=\"\" data-bid=\"");
	stringToPrecomputedChunk("<template data-rri=\"\" data-bid=\"");
	stringToPrecomputedChunk("\" data-sid=\"");
	stringToPrecomputedChunk("\" data-sty=\"");
	var clientRenderScriptFunctionOnly = stringToPrecomputedChunk("$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data=\"$!\",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};"), clientRenderScript1Full = stringToPrecomputedChunk("$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data=\"$!\",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};;$RX(\""), clientRenderScript1Partial = stringToPrecomputedChunk("$RX(\""), clientRenderScript1A = stringToPrecomputedChunk("\""), clientRenderErrorScriptArgInterstitial = stringToPrecomputedChunk(","), clientRenderErrorScriptNull = stringToPrecomputedChunk("null"), clientRenderScriptEnd = stringToPrecomputedChunk(")<\/script>");
	stringToPrecomputedChunk("<template data-rxi=\"\" data-bid=\"");
	stringToPrecomputedChunk("\" data-dgst=\"");
	stringToPrecomputedChunk("\" data-msg=\"");
	stringToPrecomputedChunk("\" data-stck=\"");
	stringToPrecomputedChunk("\" data-cstck=\"");
	var regexForJSStringsInInstructionScripts = /[<\u2028\u2029]/g;
	function escapeJSStringsForInstructionScripts(input) {
		return JSON.stringify(input).replace(regexForJSStringsInInstructionScripts, function(match) {
			switch (match) {
				case "<": return "\\u003c";
				case "\u2028": return "\\u2028";
				case "\u2029": return "\\u2029";
				default: throw Error("escapeJSStringsForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React");
			}
		});
	}
	var regexForJSStringsInScripts = /[&><\u2028\u2029]/g;
	function escapeJSObjectForInstructionScripts(input) {
		return JSON.stringify(input).replace(regexForJSStringsInScripts, function(match) {
			switch (match) {
				case "&": return "\\u0026";
				case ">": return "\\u003e";
				case "<": return "\\u003c";
				case "\u2028": return "\\u2028";
				case "\u2029": return "\\u2029";
				default: throw Error("escapeJSObjectForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React");
			}
		});
	}
	var lateStyleTagResourceOpen1 = stringToPrecomputedChunk(" media=\"not all\" data-precedence=\""), lateStyleTagResourceOpen2 = stringToPrecomputedChunk("\" data-href=\""), lateStyleTagResourceOpen3 = stringToPrecomputedChunk("\">"), lateStyleTagTemplateClose = stringToPrecomputedChunk("</style>"), currentlyRenderingBoundaryHasStylesToHoist = !1, destinationHasCapacity = !0;
	function flushStyleTagsLateForBoundary(styleQueue) {
		var rules = styleQueue.rules, hrefs = styleQueue.hrefs, i = 0;
		if (hrefs.length) {
			writeChunk(this, currentlyFlushingRenderState.startInlineStyle);
			writeChunk(this, lateStyleTagResourceOpen1);
			writeChunk(this, styleQueue.precedence);
			for (writeChunk(this, lateStyleTagResourceOpen2); i < hrefs.length - 1; i++) writeChunk(this, hrefs[i]), writeChunk(this, spaceSeparator);
			writeChunk(this, hrefs[i]);
			writeChunk(this, lateStyleTagResourceOpen3);
			for (i = 0; i < rules.length; i++) writeChunk(this, rules[i]);
			destinationHasCapacity = writeChunkAndReturn(this, lateStyleTagTemplateClose);
			currentlyRenderingBoundaryHasStylesToHoist = !0;
			rules.length = 0;
			hrefs.length = 0;
		}
	}
	function hasStylesToHoist(stylesheet) {
		return 2 !== stylesheet.state ? currentlyRenderingBoundaryHasStylesToHoist = !0 : !1;
	}
	function writeHoistablesForBoundary(destination, hoistableState, renderState) {
		currentlyRenderingBoundaryHasStylesToHoist = !1;
		destinationHasCapacity = !0;
		currentlyFlushingRenderState = renderState;
		hoistableState.styles.forEach(flushStyleTagsLateForBoundary, destination);
		currentlyFlushingRenderState = null;
		hoistableState.stylesheets.forEach(hasStylesToHoist);
		currentlyRenderingBoundaryHasStylesToHoist && (renderState.stylesToHoist = !0);
		return destinationHasCapacity;
	}
	function flushResource(resource) {
		for (var i = 0; i < resource.length; i++) writeChunk(this, resource[i]);
		resource.length = 0;
	}
	var stylesheetFlushingQueue = [];
	function flushStyleInPreamble(stylesheet) {
		pushLinkImpl(stylesheetFlushingQueue, stylesheet.props);
		for (var i = 0; i < stylesheetFlushingQueue.length; i++) writeChunk(this, stylesheetFlushingQueue[i]);
		stylesheetFlushingQueue.length = 0;
		stylesheet.state = 2;
	}
	var styleTagResourceOpen1 = stringToPrecomputedChunk(" data-precedence=\""), styleTagResourceOpen2 = stringToPrecomputedChunk("\" data-href=\""), spaceSeparator = stringToPrecomputedChunk(" "), styleTagResourceOpen3 = stringToPrecomputedChunk("\">"), styleTagResourceClose = stringToPrecomputedChunk("</style>");
	function flushStylesInPreamble(styleQueue) {
		var hasStylesheets = 0 < styleQueue.sheets.size;
		styleQueue.sheets.forEach(flushStyleInPreamble, this);
		styleQueue.sheets.clear();
		var rules = styleQueue.rules, hrefs = styleQueue.hrefs;
		if (!hasStylesheets || hrefs.length) {
			writeChunk(this, currentlyFlushingRenderState.startInlineStyle);
			writeChunk(this, styleTagResourceOpen1);
			writeChunk(this, styleQueue.precedence);
			styleQueue = 0;
			if (hrefs.length) {
				for (writeChunk(this, styleTagResourceOpen2); styleQueue < hrefs.length - 1; styleQueue++) writeChunk(this, hrefs[styleQueue]), writeChunk(this, spaceSeparator);
				writeChunk(this, hrefs[styleQueue]);
			}
			writeChunk(this, styleTagResourceOpen3);
			for (styleQueue = 0; styleQueue < rules.length; styleQueue++) writeChunk(this, rules[styleQueue]);
			writeChunk(this, styleTagResourceClose);
			rules.length = 0;
			hrefs.length = 0;
		}
	}
	function preloadLateStyle(stylesheet) {
		if (0 === stylesheet.state) {
			stylesheet.state = 1;
			var props = stylesheet.props;
			pushLinkImpl(stylesheetFlushingQueue, {
				rel: "preload",
				as: "style",
				href: stylesheet.props.href,
				crossOrigin: props.crossOrigin,
				fetchPriority: props.fetchPriority,
				integrity: props.integrity,
				media: props.media,
				hrefLang: props.hrefLang,
				referrerPolicy: props.referrerPolicy
			});
			for (stylesheet = 0; stylesheet < stylesheetFlushingQueue.length; stylesheet++) writeChunk(this, stylesheetFlushingQueue[stylesheet]);
			stylesheetFlushingQueue.length = 0;
		}
	}
	function preloadLateStyles(styleQueue) {
		styleQueue.sheets.forEach(preloadLateStyle, this);
		styleQueue.sheets.clear();
	}
	stringToPrecomputedChunk("<link rel=\"expect\" href=\"#");
	stringToPrecomputedChunk("\" blocking=\"render\"/>");
	var completedShellIdAttributeStart = stringToPrecomputedChunk(" id=\"");
	function pushCompletedShellIdAttribute(target, resumableState) {
		0 === (resumableState.instructions & 32) && (resumableState.instructions |= 32, target.push(completedShellIdAttributeStart, escapeTextForBrowser("_" + resumableState.idPrefix + "R_"), attributeEnd));
	}
	var arrayFirstOpenBracket = stringToPrecomputedChunk("["), arraySubsequentOpenBracket = stringToPrecomputedChunk(",["), arrayInterstitial = stringToPrecomputedChunk(","), arrayCloseBracket = stringToPrecomputedChunk("]");
	function writeStyleResourceDependenciesInJS(destination, hoistableState) {
		writeChunk(destination, arrayFirstOpenBracket);
		var nextArrayOpenBrackChunk = arrayFirstOpenBracket;
		hoistableState.stylesheets.forEach(function(resource) {
			if (2 !== resource.state) if (3 === resource.state) writeChunk(destination, nextArrayOpenBrackChunk), writeChunk(destination, escapeJSObjectForInstructionScripts("" + resource.props.href)), writeChunk(destination, arrayCloseBracket), nextArrayOpenBrackChunk = arraySubsequentOpenBracket;
			else {
				writeChunk(destination, nextArrayOpenBrackChunk);
				var precedence = resource.props["data-precedence"], props = resource.props;
				writeChunk(destination, escapeJSObjectForInstructionScripts(sanitizeURL("" + resource.props.href)));
				precedence = "" + precedence;
				writeChunk(destination, arrayInterstitial);
				writeChunk(destination, escapeJSObjectForInstructionScripts(precedence));
				for (var propKey in props) if (hasOwnProperty.call(props, propKey) && (precedence = props[propKey], null != precedence)) switch (propKey) {
					case "href":
					case "rel":
					case "precedence":
					case "data-precedence": break;
					case "children":
					case "dangerouslySetInnerHTML": throw Error("link is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");
					default: writeStyleResourceAttributeInJS(destination, propKey, precedence);
				}
				writeChunk(destination, arrayCloseBracket);
				nextArrayOpenBrackChunk = arraySubsequentOpenBracket;
				resource.state = 3;
			}
		});
		writeChunk(destination, arrayCloseBracket);
	}
	function writeStyleResourceAttributeInJS(destination, name, value) {
		var attributeName = name.toLowerCase();
		switch (typeof value) {
			case "function":
			case "symbol": return;
		}
		switch (name) {
			case "innerHTML":
			case "dangerouslySetInnerHTML":
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "style":
			case "ref": return;
			case "className":
				attributeName = "class";
				name = "" + value;
				break;
			case "hidden":
				if (!1 === value) return;
				name = "";
				break;
			case "src":
			case "href":
				value = sanitizeURL(value);
				name = "" + value;
				break;
			default:
				if (2 < name.length && ("o" === name[0] || "O" === name[0]) && ("n" === name[1] || "N" === name[1]) || !isAttributeNameSafe(name)) return;
				name = "" + value;
		}
		writeChunk(destination, arrayInterstitial);
		writeChunk(destination, escapeJSObjectForInstructionScripts(attributeName));
		writeChunk(destination, arrayInterstitial);
		writeChunk(destination, escapeJSObjectForInstructionScripts(name));
	}
	function createHoistableState() {
		return {
			styles: /* @__PURE__ */ new Set(),
			stylesheets: /* @__PURE__ */ new Set(),
			suspenseyImages: !1
		};
	}
	function prefetchDNS(href) {
		var request = resolveRequest();
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if ("string" === typeof href && href) {
				if (!resumableState.dnsResources.hasOwnProperty(href)) {
					resumableState.dnsResources[href] = null;
					resumableState = renderState.headers;
					var header, JSCompiler_temp;
					if (JSCompiler_temp = resumableState && 0 < resumableState.remainingCapacity) JSCompiler_temp = (header = "<" + ("" + href).replace(regexForHrefInLinkHeaderURLContext, escapeHrefForLinkHeaderURLContextReplacer) + ">; rel=dns-prefetch", 0 <= (resumableState.remainingCapacity -= header.length + 2));
					JSCompiler_temp ? (renderState.resets.dns[href] = null, resumableState.preconnects && (resumableState.preconnects += ", "), resumableState.preconnects += header) : (header = [], pushLinkImpl(header, {
						href,
						rel: "dns-prefetch"
					}), renderState.preconnects.add(header));
				}
				enqueueFlush(request);
			}
		} else previousDispatcher.D(href);
	}
	function preconnect(href, crossOrigin) {
		var request = resolveRequest();
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if ("string" === typeof href && href) {
				var bucket = "use-credentials" === crossOrigin ? "credentials" : "string" === typeof crossOrigin ? "anonymous" : "default";
				if (!resumableState.connectResources[bucket].hasOwnProperty(href)) {
					resumableState.connectResources[bucket][href] = null;
					resumableState = renderState.headers;
					var header, JSCompiler_temp;
					if (JSCompiler_temp = resumableState && 0 < resumableState.remainingCapacity) {
						JSCompiler_temp = "<" + ("" + href).replace(regexForHrefInLinkHeaderURLContext, escapeHrefForLinkHeaderURLContextReplacer) + ">; rel=preconnect";
						if ("string" === typeof crossOrigin) {
							var escapedCrossOrigin = ("" + crossOrigin).replace(regexForLinkHeaderQuotedParamValueContext, escapeStringForLinkHeaderQuotedParamValueContextReplacer);
							JSCompiler_temp += "; crossorigin=\"" + escapedCrossOrigin + "\"";
						}
						JSCompiler_temp = (header = JSCompiler_temp, 0 <= (resumableState.remainingCapacity -= header.length + 2));
					}
					JSCompiler_temp ? (renderState.resets.connect[bucket][href] = null, resumableState.preconnects && (resumableState.preconnects += ", "), resumableState.preconnects += header) : (bucket = [], pushLinkImpl(bucket, {
						rel: "preconnect",
						href,
						crossOrigin
					}), renderState.preconnects.add(bucket));
				}
				enqueueFlush(request);
			}
		} else previousDispatcher.C(href, crossOrigin);
	}
	function preload(href, as, options) {
		var request = resolveRequest();
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if (as && href) {
				switch (as) {
					case "image":
						if (options) {
							var imageSrcSet = options.imageSrcSet;
							var imageSizes = options.imageSizes;
							var fetchPriority = options.fetchPriority;
						}
						var key = imageSrcSet ? imageSrcSet + "\n" + (imageSizes || "") : href;
						if (resumableState.imageResources.hasOwnProperty(key)) return;
						resumableState.imageResources[key] = PRELOAD_NO_CREDS;
						resumableState = renderState.headers;
						var header;
						resumableState && 0 < resumableState.remainingCapacity && "string" !== typeof imageSrcSet && "high" === fetchPriority && (header = getPreloadAsHeader(href, as, options), 0 <= (resumableState.remainingCapacity -= header.length + 2)) ? (renderState.resets.image[key] = PRELOAD_NO_CREDS, resumableState.highImagePreloads && (resumableState.highImagePreloads += ", "), resumableState.highImagePreloads += header) : (resumableState = [], pushLinkImpl(resumableState, assign({
							rel: "preload",
							href: imageSrcSet ? void 0 : href,
							as
						}, options)), "high" === fetchPriority ? renderState.highImagePreloads.add(resumableState) : (renderState.bulkPreloads.add(resumableState), renderState.preloads.images.set(key, resumableState)));
						break;
					case "style":
						if (resumableState.styleResources.hasOwnProperty(href)) return;
						imageSrcSet = [];
						pushLinkImpl(imageSrcSet, assign({
							rel: "preload",
							href,
							as
						}, options));
						resumableState.styleResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
						renderState.preloads.stylesheets.set(href, imageSrcSet);
						renderState.bulkPreloads.add(imageSrcSet);
						break;
					case "script":
						if (resumableState.scriptResources.hasOwnProperty(href)) return;
						imageSrcSet = [];
						renderState.preloads.scripts.set(href, imageSrcSet);
						renderState.bulkPreloads.add(imageSrcSet);
						pushLinkImpl(imageSrcSet, assign({
							rel: "preload",
							href,
							as
						}, options));
						resumableState.scriptResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
						break;
					default:
						if (resumableState.unknownResources.hasOwnProperty(as)) {
							if (imageSrcSet = resumableState.unknownResources[as], imageSrcSet.hasOwnProperty(href)) return;
						} else imageSrcSet = {}, resumableState.unknownResources[as] = imageSrcSet;
						imageSrcSet[href] = PRELOAD_NO_CREDS;
						if ((resumableState = renderState.headers) && 0 < resumableState.remainingCapacity && "font" === as && (key = getPreloadAsHeader(href, as, options), 0 <= (resumableState.remainingCapacity -= key.length + 2))) renderState.resets.font[href] = PRELOAD_NO_CREDS, resumableState.fontPreloads && (resumableState.fontPreloads += ", "), resumableState.fontPreloads += key;
						else switch (resumableState = [], href = assign({
							rel: "preload",
							href,
							as
						}, options), pushLinkImpl(resumableState, href), as) {
							case "font":
								renderState.fontPreloads.add(resumableState);
								break;
							default: renderState.bulkPreloads.add(resumableState);
						}
				}
				enqueueFlush(request);
			}
		} else previousDispatcher.L(href, as, options);
	}
	function preloadModule(href, options) {
		var request = resolveRequest();
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if (href) {
				var as = options && "string" === typeof options.as ? options.as : "script";
				switch (as) {
					case "script":
						if (resumableState.moduleScriptResources.hasOwnProperty(href)) return;
						as = [];
						resumableState.moduleScriptResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
						renderState.preloads.moduleScripts.set(href, as);
						break;
					default:
						if (resumableState.moduleUnknownResources.hasOwnProperty(as)) {
							var resources = resumableState.moduleUnknownResources[as];
							if (resources.hasOwnProperty(href)) return;
						} else resources = {}, resumableState.moduleUnknownResources[as] = resources;
						as = [];
						resources[href] = PRELOAD_NO_CREDS;
				}
				pushLinkImpl(as, assign({
					rel: "modulepreload",
					href
				}, options));
				renderState.bulkPreloads.add(as);
				enqueueFlush(request);
			}
		} else previousDispatcher.m(href, options);
	}
	function preinitStyle(href, precedence, options) {
		var request = resolveRequest();
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if (href) {
				precedence = precedence || "default";
				var styleQueue = renderState.styles.get(precedence), resourceState = resumableState.styleResources.hasOwnProperty(href) ? resumableState.styleResources[href] : void 0;
				null !== resourceState && (resumableState.styleResources[href] = null, styleQueue || (styleQueue = {
					precedence: escapeTextForBrowser(precedence),
					rules: [],
					hrefs: [],
					sheets: /* @__PURE__ */ new Map()
				}, renderState.styles.set(precedence, styleQueue)), precedence = {
					state: 0,
					props: assign({
						rel: "stylesheet",
						href,
						"data-precedence": precedence
					}, options)
				}, resourceState && (2 === resourceState.length && adoptPreloadCredentials(precedence.props, resourceState), (renderState = renderState.preloads.stylesheets.get(href)) && 0 < renderState.length ? renderState.length = 0 : precedence.state = 1), styleQueue.sheets.set(href, precedence), enqueueFlush(request));
			}
		} else previousDispatcher.S(href, precedence, options);
	}
	function preinitScript(src, options) {
		var request = resolveRequest();
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if (src) {
				var resourceState = resumableState.scriptResources.hasOwnProperty(src) ? resumableState.scriptResources[src] : void 0;
				null !== resourceState && (resumableState.scriptResources[src] = null, options = assign({
					src,
					async: !0
				}, options), resourceState && (2 === resourceState.length && adoptPreloadCredentials(options, resourceState), src = renderState.preloads.scripts.get(src)) && (src.length = 0), src = [], renderState.scripts.add(src), pushScriptImpl(src, options), enqueueFlush(request));
			}
		} else previousDispatcher.X(src, options);
	}
	function preinitModuleScript(src, options) {
		var request = resolveRequest();
		if (request) {
			var resumableState = request.resumableState, renderState = request.renderState;
			if (src) {
				var resourceState = resumableState.moduleScriptResources.hasOwnProperty(src) ? resumableState.moduleScriptResources[src] : void 0;
				null !== resourceState && (resumableState.moduleScriptResources[src] = null, options = assign({
					src,
					type: "module",
					async: !0
				}, options), resourceState && (2 === resourceState.length && adoptPreloadCredentials(options, resourceState), src = renderState.preloads.moduleScripts.get(src)) && (src.length = 0), src = [], renderState.scripts.add(src), pushScriptImpl(src, options), enqueueFlush(request));
			}
		} else previousDispatcher.M(src, options);
	}
	function adoptPreloadCredentials(target, preloadState) {
		target.crossOrigin ??= preloadState[0];
		target.integrity ??= preloadState[1];
	}
	function getPreloadAsHeader(href, as, params) {
		href = ("" + href).replace(regexForHrefInLinkHeaderURLContext, escapeHrefForLinkHeaderURLContextReplacer);
		as = ("" + as).replace(regexForLinkHeaderQuotedParamValueContext, escapeStringForLinkHeaderQuotedParamValueContextReplacer);
		as = "<" + href + ">; rel=preload; as=\"" + as + "\"";
		for (var paramName in params) hasOwnProperty.call(params, paramName) && (href = params[paramName], "string" === typeof href && (as += "; " + paramName.toLowerCase() + "=\"" + ("" + href).replace(regexForLinkHeaderQuotedParamValueContext, escapeStringForLinkHeaderQuotedParamValueContextReplacer) + "\""));
		return as;
	}
	var regexForHrefInLinkHeaderURLContext = /[<>\r\n]/g;
	function escapeHrefForLinkHeaderURLContextReplacer(match) {
		switch (match) {
			case "<": return "%3C";
			case ">": return "%3E";
			case "\n": return "%0A";
			case "\r": return "%0D";
			default: throw Error("escapeLinkHrefForHeaderContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React");
		}
	}
	var regexForLinkHeaderQuotedParamValueContext = /["';,\r\n]/g;
	function escapeStringForLinkHeaderQuotedParamValueContextReplacer(match) {
		switch (match) {
			case "\"": return "%22";
			case "'": return "%27";
			case ";": return "%3B";
			case ",": return "%2C";
			case "\n": return "%0A";
			case "\r": return "%0D";
			default: throw Error("escapeStringForLinkHeaderQuotedParamValueContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React");
		}
	}
	function hoistStyleQueueDependency(styleQueue) {
		this.styles.add(styleQueue);
	}
	function hoistStylesheetDependency(stylesheet) {
		this.stylesheets.add(stylesheet);
	}
	function hoistHoistables(parentState, childState) {
		childState.styles.forEach(hoistStyleQueueDependency, parentState);
		childState.stylesheets.forEach(hoistStylesheetDependency, parentState);
		childState.suspenseyImages && (parentState.suspenseyImages = !0);
	}
	function hasSuspenseyContent(hoistableState, flushingInShell) {
		return flushingInShell ? hoistableState.suspenseyImages : 0 < hoistableState.stylesheets.size || hoistableState.suspenseyImages;
	}
	var bind = Function.prototype.bind, requestStorage = new async_hooks.AsyncLocalStorage(), REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
	function getComponentNameFromType(type) {
		if (null == type) return null;
		if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
		if ("string" === typeof type) return type;
		switch (type) {
			case REACT_FRAGMENT_TYPE: return "Fragment";
			case REACT_PROFILER_TYPE: return "Profiler";
			case REACT_STRICT_MODE_TYPE: return "StrictMode";
			case REACT_SUSPENSE_TYPE: return "Suspense";
			case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
			case REACT_ACTIVITY_TYPE: return "Activity";
			case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
		}
		if ("object" === typeof type) switch (type.$$typeof) {
			case REACT_PORTAL_TYPE: return "Portal";
			case REACT_CONTEXT_TYPE: return type.displayName || "Context";
			case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
			case REACT_FORWARD_REF_TYPE:
				var innerType = type.render;
				type = type.displayName;
				type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
				return type;
			case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
			case REACT_LAZY_TYPE:
				innerType = type._payload;
				type = type._init;
				try {
					return getComponentNameFromType(type(innerType));
				} catch (x) {}
		}
		return null;
	}
	var emptyContextObject = {}, currentActiveSnapshot = null;
	function popToNearestCommonAncestor(prev, next) {
		if (prev !== next) {
			prev.context._currentValue = prev.parentValue;
			prev = prev.parent;
			var parentNext = next.parent;
			if (null === prev) {
				if (null !== parentNext) throw Error("The stacks must reach the root at the same time. This is a bug in React.");
			} else {
				if (null === parentNext) throw Error("The stacks must reach the root at the same time. This is a bug in React.");
				popToNearestCommonAncestor(prev, parentNext);
			}
			next.context._currentValue = next.value;
		}
	}
	function popAllPrevious(prev) {
		prev.context._currentValue = prev.parentValue;
		prev = prev.parent;
		null !== prev && popAllPrevious(prev);
	}
	function pushAllNext(next) {
		var parentNext = next.parent;
		null !== parentNext && pushAllNext(parentNext);
		next.context._currentValue = next.value;
	}
	function popPreviousToCommonLevel(prev, next) {
		prev.context._currentValue = prev.parentValue;
		prev = prev.parent;
		if (null === prev) throw Error("The depth must equal at least at zero before reaching the root. This is a bug in React.");
		prev.depth === next.depth ? popToNearestCommonAncestor(prev, next) : popPreviousToCommonLevel(prev, next);
	}
	function popNextToCommonLevel(prev, next) {
		var parentNext = next.parent;
		if (null === parentNext) throw Error("The depth must equal at least at zero before reaching the root. This is a bug in React.");
		prev.depth === parentNext.depth ? popToNearestCommonAncestor(prev, parentNext) : popNextToCommonLevel(prev, parentNext);
		next.context._currentValue = next.value;
	}
	function switchContext(newSnapshot) {
		var prev = currentActiveSnapshot;
		prev !== newSnapshot && (null === prev ? pushAllNext(newSnapshot) : null === newSnapshot ? popAllPrevious(prev) : prev.depth === newSnapshot.depth ? popToNearestCommonAncestor(prev, newSnapshot) : prev.depth > newSnapshot.depth ? popPreviousToCommonLevel(prev, newSnapshot) : popNextToCommonLevel(prev, newSnapshot), currentActiveSnapshot = newSnapshot);
	}
	var classComponentUpdater = {
		enqueueSetState: function(inst, payload) {
			inst = inst._reactInternals;
			null !== inst.queue && inst.queue.push(payload);
		},
		enqueueReplaceState: function(inst, payload) {
			inst = inst._reactInternals;
			inst.replace = !0;
			inst.queue = [payload];
		},
		enqueueForceUpdate: function() {}
	}, emptyTreeContext = {
		id: 1,
		overflow: ""
	};
	function getTreeId(context) {
		var overflow = context.overflow;
		context = context.id;
		return (context & ~(1 << 32 - clz32(context) - 1)).toString(32) + overflow;
	}
	function pushTreeContext(baseContext, totalChildren, index) {
		var baseIdWithLeadingBit = baseContext.id;
		baseContext = baseContext.overflow;
		var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
		baseIdWithLeadingBit &= ~(1 << baseLength);
		index += 1;
		var length = 32 - clz32(totalChildren) + baseLength;
		if (30 < length) {
			var numberOfOverflowBits = baseLength - baseLength % 5;
			length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
			baseIdWithLeadingBit >>= numberOfOverflowBits;
			baseLength -= numberOfOverflowBits;
			return {
				id: 1 << 32 - clz32(totalChildren) + baseLength | index << baseLength | baseIdWithLeadingBit,
				overflow: length + baseContext
			};
		}
		return {
			id: 1 << length | index << baseLength | baseIdWithLeadingBit,
			overflow: baseContext
		};
	}
	var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback, log = Math.log, LN2 = Math.LN2;
	function clz32Fallback(x) {
		x >>>= 0;
		return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
	}
	function noop() {}
	var SuspenseException = Error("Suspense Exception: This is not a real error! It's an implementation detail of `use` to interrupt the current render. You must either rethrow it immediately, or move the `use` call outside of the `try/catch` block. Capturing without rethrowing will lead to unexpected behavior.\n\nTo handle async errors, wrap your component in an error boundary, or call the promise's `.catch` method and pass the result to `use`.");
	function trackUsedThenable(thenableState, thenable, index) {
		index = thenableState[index];
		void 0 === index ? thenableState.push(thenable) : index !== thenable && (thenable.then(noop, noop), thenable = index);
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected":
				thenableState = thenable.reason;
				if (void 0 === thenableState && !("reason" in thenable)) throw Error("A rejected Promise was passed to React without a `reason` property. React threw a generic error from where the Promise was used to assist in identifying the problematic Promise. Make sure that instrumented Promises correctly set the `reason` property when setting `status` to `'rejected'`.");
				throw thenableState;
			default:
				"string" === typeof thenable.status ? thenable.then(noop, noop) : (thenableState = thenable, thenableState.status = "pending", thenableState.then(function(fulfilledValue) {
					if ("pending" === thenable.status) {
						var fulfilledThenable = thenable;
						fulfilledThenable.status = "fulfilled";
						fulfilledThenable.value = fulfilledValue;
					}
				}, function(error) {
					if ("pending" === thenable.status) {
						var rejectedThenable = thenable;
						rejectedThenable.status = "rejected";
						rejectedThenable.reason = error;
					}
				}));
				switch (thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenable.reason;
				}
				suspendedThenable = thenable;
				throw SuspenseException;
		}
	}
	var suspendedThenable = null;
	function getSuspendedThenable() {
		if (null === suspendedThenable) throw Error("Expected a suspended thenable. This is a bug in React. Please file an issue.");
		var thenable = suspendedThenable;
		suspendedThenable = null;
		return thenable;
	}
	function is(x, y) {
		return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
	}
	var objectIs = "function" === typeof Object.is ? Object.is : is, currentlyRenderingComponent = null, currentlyRenderingTask = null, currentlyRenderingRequest = null, currentlyRenderingKeyPath = null, firstWorkInProgressHook = null, workInProgressHook = null, isReRender = !1, didScheduleRenderPhaseUpdate = !1, localIdCounter = 0, actionStateCounter = 0, actionStateMatchingIndex = -1, thenableIndexCounter = 0, thenableState = null;
	function createRecoverableError(recoverable) {
		recoverable = recoverable._reason;
		if ("function" === typeof recoverable) try {
			var initializedReason = recoverable();
		} catch ($jscomp$unused$catch) {
			initializedReason = "The reason for browser-only rendering could not be determined because its initializer threw.";
		}
		else initializedReason = recoverable;
		initializedReason = Error("Browser-only rendering was requested by `browser()`.", void 0 === recoverable ? void 0 : { cause: initializedReason });
		Object.defineProperty(initializedReason, REACT_RECOVERABLE_TYPE, { value: !0 });
		return initializedReason;
	}
	function isRecoverableError(error) {
		return "object" !== typeof error || null === error ? !1 : !0 === error[REACT_RECOVERABLE_TYPE];
	}
	function cloneRecoverableErrorAsFatal(recoverableError) {
		var fatalRecoverableError = Error("The server render could not complete because client rendering was requested outside a Suspense boundary. See this error's cause for additional details.", hasOwnProperty.call(recoverableError, "cause") ? { cause: recoverableError.cause } : void 0);
		recoverableError = recoverableError.stack;
		if (void 0 !== recoverableError) {
			var frameStart = recoverableError.indexOf("\n");
			fatalRecoverableError.stack = fatalRecoverableError.name + ": " + fatalRecoverableError.message + (-1 === frameStart ? "" : recoverableError.slice(frameStart));
		} else fatalRecoverableError.stack = void 0;
		return fatalRecoverableError;
	}
	var renderPhaseUpdates = null, numberOfReRenders = 0;
	function resolveCurrentlyRenderingComponent() {
		if (null === currentlyRenderingComponent) throw Error("Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.");
		return currentlyRenderingComponent;
	}
	function createHook() {
		if (0 < numberOfReRenders) throw Error("Rendered more hooks than during the previous render");
		return {
			memoizedState: null,
			queue: null,
			next: null
		};
	}
	function createWorkInProgressHook() {
		null === workInProgressHook ? null === firstWorkInProgressHook ? (isReRender = !1, firstWorkInProgressHook = workInProgressHook = createHook()) : (isReRender = !0, workInProgressHook = firstWorkInProgressHook) : null === workInProgressHook.next ? (isReRender = !1, workInProgressHook = workInProgressHook.next = createHook()) : (isReRender = !0, workInProgressHook = workInProgressHook.next);
		return workInProgressHook;
	}
	function getThenableStateAfterSuspending() {
		var state = thenableState;
		thenableState = null;
		return state;
	}
	function resetHooksState() {
		currentlyRenderingKeyPath = currentlyRenderingRequest = currentlyRenderingTask = currentlyRenderingComponent = null;
		didScheduleRenderPhaseUpdate = !1;
		firstWorkInProgressHook = null;
		numberOfReRenders = 0;
		workInProgressHook = renderPhaseUpdates = null;
	}
	function basicStateReducer(state, action) {
		return "function" === typeof action ? action(state) : action;
	}
	function useReducer(reducer, initialArg, init) {
		currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
		workInProgressHook = createWorkInProgressHook();
		if (isReRender) {
			var queue = workInProgressHook.queue;
			initialArg = queue.dispatch;
			if (null !== renderPhaseUpdates && (init = renderPhaseUpdates.get(queue), void 0 !== init)) {
				renderPhaseUpdates.delete(queue);
				queue = workInProgressHook.memoizedState;
				do
					queue = reducer(queue, init.action), init = init.next;
				while (null !== init);
				workInProgressHook.memoizedState = queue;
				return [queue, initialArg];
			}
			return [workInProgressHook.memoizedState, initialArg];
		}
		reducer = reducer === basicStateReducer ? "function" === typeof initialArg ? initialArg() : initialArg : void 0 !== init ? init(initialArg) : initialArg;
		workInProgressHook.memoizedState = reducer;
		reducer = workInProgressHook.queue = {
			last: null,
			dispatch: null
		};
		reducer = reducer.dispatch = dispatchAction.bind(null, currentlyRenderingComponent, reducer);
		return [workInProgressHook.memoizedState, reducer];
	}
	function useMemo(nextCreate, deps) {
		currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
		workInProgressHook = createWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		if (null !== workInProgressHook) {
			var prevState = workInProgressHook.memoizedState;
			if (null !== prevState && null !== deps) {
				var prevDeps = prevState[1];
				a: if (null === prevDeps) prevDeps = !1;
				else {
					for (var i = 0; i < prevDeps.length && i < deps.length; i++) if (!objectIs(deps[i], prevDeps[i])) {
						prevDeps = !1;
						break a;
					}
					prevDeps = !0;
				}
				if (prevDeps) return prevState[0];
			}
		}
		nextCreate = nextCreate();
		workInProgressHook.memoizedState = [nextCreate, deps];
		return nextCreate;
	}
	function dispatchAction(componentIdentity, queue, action) {
		if (25 <= numberOfReRenders) throw Error("Too many re-renders. React limits the number of renders to prevent an infinite loop.");
		if (componentIdentity === currentlyRenderingComponent) if (didScheduleRenderPhaseUpdate = !0, componentIdentity = {
			action,
			next: null
		}, null === renderPhaseUpdates && (renderPhaseUpdates = /* @__PURE__ */ new Map()), action = renderPhaseUpdates.get(queue), void 0 === action) renderPhaseUpdates.set(queue, componentIdentity);
		else {
			for (queue = action; null !== queue.next;) queue = queue.next;
			queue.next = componentIdentity;
		}
	}
	function throwOnUseEffectEventCall() {
		throw Error("A function wrapped in useEffectEvent can't be called during rendering.");
	}
	function unsupportedStartTransition() {
		throw Error("startTransition cannot be called during server rendering.");
	}
	function unsupportedSetOptimisticState() {
		throw Error("Cannot update optimistic state while rendering.");
	}
	function createPostbackActionStateKey(permalink, componentKeyPath, hookIndex) {
		if (void 0 !== permalink) return "p" + permalink;
		permalink = JSON.stringify([
			componentKeyPath,
			null,
			hookIndex
		]);
		componentKeyPath = crypto.createHash("md5");
		componentKeyPath.update(permalink);
		return "k" + componentKeyPath.digest("hex");
	}
	function useActionState(action, initialState, permalink) {
		resolveCurrentlyRenderingComponent();
		var actionStateHookIndex = actionStateCounter++, request = currentlyRenderingRequest;
		if ("function" === typeof action.$$FORM_ACTION) {
			var nextPostbackStateKey = null, componentKeyPath = currentlyRenderingKeyPath;
			request = request.formState;
			var isSignatureEqual = action.$$IS_SIGNATURE_EQUAL;
			if (null !== request && "function" === typeof isSignatureEqual) {
				var postbackKey = request[1];
				isSignatureEqual.call(action, request[2], request[3]) && (nextPostbackStateKey = createPostbackActionStateKey(permalink, componentKeyPath, actionStateHookIndex), postbackKey === nextPostbackStateKey && (actionStateMatchingIndex = actionStateHookIndex, initialState = request[0]));
			}
			var boundAction = action.bind(null, initialState);
			action = function(payload) {
				boundAction(payload);
			};
			"function" === typeof boundAction.$$FORM_ACTION && (action.$$FORM_ACTION = function(prefix) {
				prefix = boundAction.$$FORM_ACTION(prefix);
				void 0 !== permalink && (permalink += "", prefix.action = permalink);
				var formData = prefix.data;
				formData && (null === nextPostbackStateKey && (nextPostbackStateKey = createPostbackActionStateKey(permalink, componentKeyPath, actionStateHookIndex)), formData.append("$ACTION_KEY", nextPostbackStateKey));
				return prefix;
			});
			return [
				initialState,
				action,
				!1
			];
		}
		var boundAction$22 = action.bind(null, initialState);
		return [
			initialState,
			function(payload) {
				boundAction$22(payload);
			},
			!1
		];
	}
	function unwrapThenable(thenable) {
		var index = thenableIndexCounter;
		thenableIndexCounter += 1;
		null === thenableState && (thenableState = []);
		return trackUsedThenable(thenableState, thenable, index);
	}
	function unsupportedRefresh() {
		throw Error("Cache cannot be refreshed during server rendering.");
	}
	var HooksDispatcher = {
		readContext: function(context) {
			return context._currentValue;
		},
		use: function(usable) {
			if (null !== usable && "object" === typeof usable) {
				if ("function" === typeof usable.then) return unwrapThenable(usable);
				if (usable.$$typeof === REACT_RECOVERABLE_TYPE) throw createRecoverableError(usable);
				if (usable.$$typeof === REACT_CONTEXT_TYPE) return usable._currentValue;
			}
			throw Error("An unsupported type was passed to use(): " + String(usable));
		},
		useContext: function(context) {
			resolveCurrentlyRenderingComponent();
			return context._currentValue;
		},
		useMemo,
		useReducer,
		useRef: function(initialValue) {
			currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
			workInProgressHook = createWorkInProgressHook();
			var previousRef = workInProgressHook.memoizedState;
			return null === previousRef ? (initialValue = { current: initialValue }, workInProgressHook.memoizedState = initialValue) : previousRef;
		},
		useState: function(initialState) {
			return useReducer(basicStateReducer, initialState);
		},
		useInsertionEffect: noop,
		useLayoutEffect: noop,
		useCallback: function(callback, deps) {
			return useMemo(function() {
				return callback;
			}, deps);
		},
		useImperativeHandle: noop,
		useEffect: noop,
		useDebugValue: noop,
		useDeferredValue: function(value, initialValue) {
			resolveCurrentlyRenderingComponent();
			return void 0 !== initialValue ? initialValue : value;
		},
		useTransition: function() {
			resolveCurrentlyRenderingComponent();
			return [!1, unsupportedStartTransition];
		},
		useId: function() {
			var treeId = getTreeId(currentlyRenderingTask.treeContext), resumableState = currentResumableState;
			if (null === resumableState) throw Error("Invalid hook call. Hooks can only be called inside of the body of a function component.");
			return makeId(resumableState, treeId, localIdCounter++);
		},
		useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
			if (void 0 === getServerSnapshot) throw Error("Missing getServerSnapshot, which is required for server-rendered content. Will revert to client rendering.");
			return getServerSnapshot();
		},
		useOptimistic: function(passthrough) {
			resolveCurrentlyRenderingComponent();
			return [passthrough, unsupportedSetOptimisticState];
		},
		useActionState,
		useFormState: useActionState,
		useHostTransitionStatus: function() {
			resolveCurrentlyRenderingComponent();
			return sharedNotPendingObject;
		},
		useMemoCache: function(size) {
			for (var data = Array(size), i = 0; i < size; i++) data[i] = REACT_MEMO_CACHE_SENTINEL;
			return data;
		},
		useCacheRefresh: function() {
			return unsupportedRefresh;
		},
		useEffectEvent: function() {
			return throwOnUseEffectEventCall;
		}
	}, currentResumableState = null, DefaultAsyncDispatcher = {
		getCacheForType: function() {
			throw Error("Not implemented.");
		},
		cacheSignal: function() {
			throw Error("Not implemented.");
		}
	};
	function prepareStackTrace(error, structuredStackTrace) {
		error = (error.name || "Error") + ": " + (error.message || "");
		for (var i = 0; i < structuredStackTrace.length; i++) error += "\n    at " + structuredStackTrace[i].toString();
		return error;
	}
	var prefix, suffix;
	function describeBuiltInComponentFrame(name) {
		if (void 0 === prefix) try {
			throw Error();
		} catch (x) {
			var match = x.stack.trim().match(/\n( *(at )?)/);
			prefix = match && match[1] || "";
			suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + prefix + name + suffix;
	}
	var reentry = !1;
	function describeNativeComponentFrame(fn, construct) {
		if (!fn || reentry) return "";
		reentry = !0;
		var previousPrepareStackTrace = Error.prepareStackTrace;
		Error.prepareStackTrace = prepareStackTrace;
		try {
			var RunInRootFrame = { DetermineComponentFrameRoot: function() {
				try {
					if (construct) {
						var Fake = function() {
							throw Error();
						};
						Object.defineProperty(Fake.prototype, "props", { set: function() {
							throw Error();
						} });
						if ("object" === typeof Reflect && Reflect.construct) {
							try {
								Reflect.construct(Fake, []);
							} catch (x) {
								var control = x;
							}
							Reflect.construct(fn, [], Fake);
						} else {
							try {
								Fake.call();
							} catch (x$24) {
								control = x$24;
							}
							Fake = !1;
							try {
								var prevProps = Object.getOwnPropertyDescriptor(fn.prototype, "props");
								Object.defineProperty(fn.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								});
								Fake = !0;
								new fn();
							} finally {
								Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
							}
						}
					} else {
						try {
							throw Error();
						} catch (x$25) {
							control = x$25;
						}
						(Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {});
					}
				} catch (sample) {
					if (sample && control && "string" === typeof sample.stack) return [sample.stack, control.stack];
				}
				return [null, null];
			} };
			RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var namePropDescriptor = Object.getOwnPropertyDescriptor(RunInRootFrame.DetermineComponentFrameRoot, "name");
			namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(RunInRootFrame.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
			if (sampleStack && controlStack) {
				var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
				for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot");) RunInRootFrame++;
				for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes("DetermineComponentFrameRoot");) namePropDescriptor++;
				if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length) for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor];) namePropDescriptor--;
				for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--) if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
					if (1 !== RunInRootFrame || 1 !== namePropDescriptor) do
						if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
							var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
							fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
							return frame;
						}
					while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
					break;
				}
			}
		} finally {
			reentry = !1, Error.prepareStackTrace = previousPrepareStackTrace;
		}
		return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
	}
	function describeComponentStackByType(type) {
		if ("string" === typeof type) return describeBuiltInComponentFrame(type);
		if ("function" === typeof type) return type.prototype && type.prototype.isReactComponent ? describeNativeComponentFrame(type, !0) : describeNativeComponentFrame(type, !1);
		if ("object" === typeof type && null !== type) {
			switch (type.$$typeof) {
				case REACT_FORWARD_REF_TYPE: return describeNativeComponentFrame(type.render, !1);
				case REACT_MEMO_TYPE: return describeNativeComponentFrame(type.type, !1);
				case REACT_LAZY_TYPE:
					var lazyComponent = type, payload = lazyComponent._payload;
					lazyComponent = lazyComponent._init;
					try {
						type = lazyComponent(payload);
					} catch (x) {
						return describeBuiltInComponentFrame("Lazy");
					}
					return describeComponentStackByType(type);
			}
			if ("string" === typeof type.name) {
				a: {
					payload = type.name;
					lazyComponent = type.env;
					var location = type.debugLocation;
					if (null != location && (type = Error.prepareStackTrace, Error.prepareStackTrace = prepareStackTrace, location = location.stack, Error.prepareStackTrace = type, location.startsWith("Error: react-stack-top-frame\n") && (location = location.slice(29)), type = location.indexOf("\n"), -1 !== type && (location = location.slice(type + 1)), type = location.indexOf("react_stack_bottom_frame"), -1 !== type && (type = location.lastIndexOf("\n", type)), type = -1 !== type ? location = location.slice(0, type) : "", location = type.lastIndexOf("\n"), type = -1 === location ? type : type.slice(location + 1), -1 !== type.indexOf(payload))) {
						payload = "\n" + type;
						break a;
					}
					payload = describeBuiltInComponentFrame(payload + (lazyComponent ? " [" + lazyComponent + "]" : ""));
				}
				return payload;
			}
		}
		switch (type) {
			case REACT_SUSPENSE_LIST_TYPE: return describeBuiltInComponentFrame("SuspenseList");
			case REACT_SUSPENSE_TYPE: return describeBuiltInComponentFrame("Suspense");
			case REACT_VIEW_TRANSITION_TYPE: return describeBuiltInComponentFrame("ViewTransition");
		}
		return "";
	}
	function getViewTransitionClassName(defaultClass, eventClass) {
		defaultClass = null == defaultClass || "string" === typeof defaultClass ? defaultClass : defaultClass.default;
		eventClass = null == eventClass || "string" === typeof eventClass ? eventClass : eventClass.default;
		return null == eventClass ? "auto" === defaultClass ? null : defaultClass : "auto" === eventClass ? null : eventClass;
	}
	function isEligibleForOutlining(request, boundary) {
		return (500 < boundary.byteSize || hasSuspenseyContent(boundary.contentState, !1) || boundary.defer) && null === boundary.preamble;
	}
	function defaultErrorHandler(error) {
		if ("object" === typeof error && null !== error && "string" === typeof error.environmentName) {
			var JSCompiler_inline_result = error.environmentName;
			error = [error].slice(0);
			"string" === typeof error[0] ? error.splice(0, 1, "\x1B[0m\x1B[7m%c%s\x1B[0m%c " + error[0], "background: #e6e6e6;background: light-dark(rgba(0,0,0,0.1), rgba(255,255,255,0.25));color: #000000;color: light-dark(#000000, #ffffff);border-radius: 2px", " " + JSCompiler_inline_result + " ", "") : error.splice(0, 0, "\x1B[0m\x1B[7m%c%s\x1B[0m%c", "background: #e6e6e6;background: light-dark(rgba(0,0,0,0.1), rgba(255,255,255,0.25));color: #000000;color: light-dark(#000000, #ffffff);border-radius: 2px", " " + JSCompiler_inline_result + " ", "");
			error.unshift(console);
			JSCompiler_inline_result = bind.apply(console.error, error);
			JSCompiler_inline_result();
		} else console.error(error);
		return null;
	}
	function RequestInstance(resumableState, renderState, rootFormatContext, progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, formState) {
		var abortSet = /* @__PURE__ */ new Set();
		this.destination = null;
		this.flushScheduled = !1;
		this.resumableState = resumableState;
		this.renderState = renderState;
		this.rootFormatContext = rootFormatContext;
		this.progressiveChunkSize = void 0 === progressiveChunkSize ? 12800 : progressiveChunkSize;
		this.status = 10;
		this.fatalError = null;
		this.aborted = !1;
		this.pendingRootTasks = this.allPendingTasks = this.nextSegmentId = 0;
		this.completedPreambleSegments = this.completedRootSegment = null;
		this.byteSize = 0;
		this.abortableTasks = abortSet;
		this.pingedTasks = [];
		this.currentTask = null;
		this.clientRenderedBoundaries = [];
		this.completedBoundaries = [];
		this.partialBoundaries = [];
		this.postponedState = this.trackedPostpones = null;
		this.onError = void 0 === onError ? defaultErrorHandler : onError;
		this.onBrowserBailout = void 0 === onBrowserBailout ? noop : onBrowserBailout;
		this.onAllReady = void 0 === onAllReady ? noop : onAllReady;
		this.onShellReady = void 0 === onShellReady ? noop : onShellReady;
		this.onShellError = void 0 === onShellError ? noop : onShellError;
		this.onFatalError = void 0 === onFatalError ? noop : onFatalError;
		this.renderLifetimeController = null;
		this.formState = void 0 === formState ? null : formState;
	}
	function createRequest(children, resumableState, renderState, rootFormatContext, progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, formState) {
		resumableState = new RequestInstance(resumableState, renderState, rootFormatContext, progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, formState);
		renderState = createPendingSegment(resumableState, 0, null, rootFormatContext, !1, !1);
		renderState.parentFlushed = !0;
		children = createRenderTask(resumableState, null, children, -1, null, renderState, null, null, resumableState.abortableTasks, null, rootFormatContext, null, emptyTreeContext, null, null);
		pushComponentStack(children);
		resumableState.pingedTasks.push(children);
		return resumableState;
	}
	function createPrerenderRequest(children, resumableState, renderState, rootFormatContext, progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError) {
		children = createRequest(children, resumableState, renderState, rootFormatContext, progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, void 0);
		children.trackedPostpones = {
			workingMap: /* @__PURE__ */ new Map(),
			rootNodes: [],
			rootSlots: null
		};
		return children;
	}
	function resumeRequest(children, postponedState, renderState, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError) {
		renderState = new RequestInstance(postponedState.resumableState, renderState, postponedState.rootFormatContext, postponedState.progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, null);
		renderState.nextSegmentId = postponedState.nextSegmentId;
		if ("number" === typeof postponedState.replaySlots) return onError = createPendingSegment(renderState, 0, null, postponedState.rootFormatContext, !1, !1), onError.parentFlushed = !0, children = createRenderTask(renderState, null, children, -1, null, onError, null, null, renderState.abortableTasks, null, postponedState.rootFormatContext, null, emptyTreeContext, null, null), pushComponentStack(children), renderState.pingedTasks.push(children), renderState;
		children = createReplayTask(renderState, null, {
			nodes: postponedState.replayNodes,
			slots: postponedState.replaySlots,
			pendingTasks: 0
		}, children, -1, null, null, renderState.abortableTasks, null, postponedState.rootFormatContext, null, emptyTreeContext, null, null);
		pushComponentStack(children);
		renderState.pingedTasks.push(children);
		return renderState;
	}
	function resumeAndPrerenderRequest(children, postponedState, renderState, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError) {
		children = resumeRequest(children, postponedState, renderState, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError);
		children.trackedPostpones = {
			workingMap: /* @__PURE__ */ new Map(),
			rootNodes: [],
			rootSlots: null
		};
		return children;
	}
	var currentRequest = null;
	function resolveRequest() {
		if (currentRequest) return currentRequest;
		var store = requestStorage.getStore();
		return store ? store : null;
	}
	function pingTask(request, task) {
		request.pingedTasks.push(task);
		1 === request.pingedTasks.length && (request.flushScheduled = null !== request.destination, null !== request.trackedPostpones || 10 === request.status ? scheduleMicrotask(function() {
			return performWork(request);
		}) : setImmediate(function() {
			return performWork(request);
		}));
	}
	function createSuspenseBoundary(request, row, fallbackAbortableTasks, preamble, defer) {
		fallbackAbortableTasks = {
			status: 0,
			rootSegmentID: -1,
			parentFlushed: !1,
			pendingTasks: 0,
			row,
			completedSegments: [],
			byteSize: 0,
			defer,
			fallbackAbortableTasks,
			errorDigest: null,
			contentState: createHoistableState(),
			fallbackState: createHoistableState(),
			preamble,
			tracked: null
		};
		null !== row && (row.pendingTasks++, preamble = row.boundaries, null !== preamble && (request.allPendingTasks++, fallbackAbortableTasks.pendingTasks++, preamble.push(fallbackAbortableTasks)), request = row.inheritedHoistables, null !== request && hoistHoistables(fallbackAbortableTasks.contentState, request));
		return fallbackAbortableTasks;
	}
	function createRenderTask(request, thenableState, node, childIndex, blockedBoundary, blockedSegment, blockedPreamble, hoistableState, abortSet, keyPath, formatContext, context, treeContext, row, componentStack) {
		request.allPendingTasks++;
		null === blockedBoundary ? request.pendingRootTasks++ : blockedBoundary.pendingTasks++;
		null !== row && row.pendingTasks++;
		var task = {
			replay: null,
			node,
			childIndex,
			ping: {
				resolve: function() {
					return pingTask(request, task);
				},
				reject: function(error) {
					request.aborted ? task.abortSet.delete(task) && finishAbortedTask(task, request, error) : pingTask(request, task);
				}
			},
			blockedBoundary,
			blockedSegment,
			blockedPreamble,
			hoistableState,
			abortSet,
			keyPath,
			formatContext,
			context,
			treeContext,
			row,
			componentStack,
			thenableState
		};
		abortSet.add(task);
		return task;
	}
	function createReplayTask(request, thenableState, replay, node, childIndex, blockedBoundary, hoistableState, abortSet, keyPath, formatContext, context, treeContext, row, componentStack) {
		request.allPendingTasks++;
		null === blockedBoundary ? request.pendingRootTasks++ : blockedBoundary.pendingTasks++;
		null !== row && row.pendingTasks++;
		replay.pendingTasks++;
		var task = {
			replay,
			node,
			childIndex,
			ping: {
				resolve: function() {
					return pingTask(request, task);
				},
				reject: function(error) {
					request.aborted ? task.abortSet.delete(task) && finishAbortedTask(task, request, error) : pingTask(request, task);
				}
			},
			blockedBoundary,
			blockedSegment: null,
			blockedPreamble: null,
			hoistableState,
			abortSet,
			keyPath,
			formatContext,
			context,
			treeContext,
			row,
			componentStack,
			thenableState
		};
		abortSet.add(task);
		return task;
	}
	function createPendingSegment(request, index, boundary, parentFormatContext, lastPushedText, textEmbedded) {
		return {
			status: 0,
			parentFlushed: !1,
			id: -1,
			index,
			chunks: [],
			children: [],
			preambleChildren: [],
			parentFormatContext,
			boundary,
			lastPushedText,
			textEmbedded
		};
	}
	function pushComponentStack(task) {
		var node = task.node;
		if ("object" === typeof node && null !== node) switch (node.$$typeof) {
			case REACT_ELEMENT_TYPE: task.componentStack = {
				parent: task.componentStack,
				type: node.type
			};
		}
	}
	function replaceSuspenseComponentStackWithSuspenseFallbackStack(componentStack) {
		return null === componentStack ? null : {
			parent: componentStack.parent,
			type: "Suspense Fallback"
		};
	}
	function getThrownInfo(node$jscomp$0) {
		var errorInfo = {};
		node$jscomp$0 && Object.defineProperty(errorInfo, "componentStack", {
			configurable: !0,
			enumerable: !0,
			get: function() {
				try {
					var info = "", node = node$jscomp$0;
					do
						info += describeComponentStackByType(node.type), node = node.parent;
					while (node);
					var JSCompiler_inline_result = info;
				} catch (x) {
					JSCompiler_inline_result = "\nError generating stack: " + x.message + "\n" + x.stack;
				}
				Object.defineProperty(errorInfo, "componentStack", { value: JSCompiler_inline_result });
				return JSCompiler_inline_result;
			}
		});
		return errorInfo;
	}
	function logRecoverableError(request, error, errorInfo) {
		if (isRecoverableError(error)) return request = request.onBrowserBailout, request(error, errorInfo), "";
		request = request.onError;
		error = request(error, errorInfo);
		if (null == error || "string" === typeof error) return "" === error ? void 0 : error;
	}
	function fatalError(request, error) {
		var onShellError = request.onShellError, onFatalError = request.onFatalError;
		0 !== request.pendingRootTasks && onShellError(error);
		onFatalError(error);
		endRenderLifetime(request);
		null !== request.destination ? (request.status = 13, request.destination.destroy(error)) : (request.status = 12, request.aborted || (request.fatalError = error));
	}
	function finishSuspenseListRow(request, row) {
		unblockSuspenseListRow(request, row.next, row.hoistables);
	}
	function unblockSuspenseListRow(request, unblockedRow, inheritedHoistables) {
		for (; null !== unblockedRow;) {
			null !== inheritedHoistables && (hoistHoistables(unblockedRow.hoistables, inheritedHoistables), unblockedRow.inheritedHoistables = inheritedHoistables);
			var unblockedBoundaries = unblockedRow.boundaries;
			if (null !== unblockedBoundaries) {
				unblockedRow.boundaries = null;
				for (var i = 0; i < unblockedBoundaries.length; i++) {
					var unblockedBoundary = unblockedBoundaries[i];
					null !== inheritedHoistables && hoistHoistables(unblockedBoundary.contentState, inheritedHoistables);
					finishedTask(request, unblockedBoundary, null, null);
				}
			}
			unblockedRow.pendingTasks--;
			if (0 < unblockedRow.pendingTasks) break;
			inheritedHoistables = unblockedRow.hoistables;
			unblockedRow = unblockedRow.next;
		}
	}
	function tryToResolveTogetherRow(request, togetherRow) {
		var boundaries = togetherRow.boundaries;
		if (null !== boundaries && togetherRow.pendingTasks === boundaries.length) {
			for (var allCompleteAndInlinable = !0, i = 0; i < boundaries.length; i++) {
				var rowBoundary = boundaries[i];
				if (1 !== rowBoundary.pendingTasks || rowBoundary.parentFlushed || isEligibleForOutlining(request, rowBoundary)) {
					allCompleteAndInlinable = !1;
					break;
				}
			}
			allCompleteAndInlinable && unblockSuspenseListRow(request, togetherRow, togetherRow.hoistables);
		}
	}
	function createSuspenseListRow(previousRow) {
		var newRow = {
			pendingTasks: 1,
			boundaries: null,
			hoistables: createHoistableState(),
			inheritedHoistables: null,
			together: !1,
			next: null
		};
		null !== previousRow && 0 < previousRow.pendingTasks && (newRow.pendingTasks++, newRow.boundaries = [], previousRow.next = newRow);
		return newRow;
	}
	function renderSuspenseListRows(request, task, keyPath, rows, revealOrder) {
		var prevKeyPath = task.keyPath, prevTreeContext = task.treeContext, prevRow = task.row;
		task.keyPath = keyPath;
		keyPath = rows.length;
		var previousSuspenseListRow = null;
		if (null !== task.replay) {
			var resumeSlots = task.replay.slots;
			if (null !== resumeSlots && "object" === typeof resumeSlots) for (var n = 0; n < keyPath; n++) {
				var i = "backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder ? n : keyPath - 1 - n, node = rows[i];
				task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow);
				task.treeContext = pushTreeContext(prevTreeContext, keyPath, i);
				var resumeSegmentID = resumeSlots[i];
				"number" === typeof resumeSegmentID ? (resumeNode(request, task, resumeSegmentID, node, i), delete resumeSlots[i]) : renderNode(request, task, node, i);
				0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
			}
			else for (resumeSlots = 0; resumeSlots < keyPath; resumeSlots++) n = "backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder ? resumeSlots : keyPath - 1 - resumeSlots, i = rows[n], task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow), task.treeContext = pushTreeContext(prevTreeContext, keyPath, n), renderNode(request, task, i, n), 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
		} else if ("backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder) for (revealOrder = 0; revealOrder < keyPath; revealOrder++) resumeSlots = rows[revealOrder], task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow), task.treeContext = pushTreeContext(prevTreeContext, keyPath, revealOrder), renderNode(request, task, resumeSlots, revealOrder), 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
		else {
			resumeSlots = task.blockedSegment;
			n = resumeSlots.children.length;
			i = resumeSlots.chunks.length;
			for (node = 0; node < keyPath; node++) {
				resumeSegmentID = "unstable_legacy-backwards" === revealOrder ? keyPath - 1 - node : node;
				var node$40 = rows[resumeSegmentID];
				task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow);
				task.treeContext = pushTreeContext(prevTreeContext, keyPath, resumeSegmentID);
				var newSegment = createPendingSegment(request, i, null, task.formatContext, 0 === resumeSegmentID ? resumeSlots.lastPushedText : !0, !0);
				resumeSlots.children.splice(n, 0, newSegment);
				task.blockedSegment = newSegment;
				try {
					renderNode(request, task, node$40, resumeSegmentID), newSegment.lastPushedText && newSegment.textEmbedded && newSegment.chunks.push(textSeparator), newSegment.status = 1, finishedSegment(request, task.blockedBoundary, newSegment), 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
				} catch (thrownValue) {
					throw newSegment.status = request.aborted ? 3 : 4, thrownValue;
				}
			}
			task.blockedSegment = resumeSlots;
			resumeSlots.lastPushedText = !1;
		}
		null !== prevRow && null !== previousSuspenseListRow && 0 < previousSuspenseListRow.pendingTasks && (prevRow.pendingTasks++, previousSuspenseListRow.next = prevRow);
		task.treeContext = prevTreeContext;
		task.row = prevRow;
		task.keyPath = prevKeyPath;
	}
	function renderWithHooks(request, task, keyPath, Component, props, secondArg) {
		var prevThenableState = task.thenableState;
		task.thenableState = null;
		currentlyRenderingComponent = {};
		currentlyRenderingTask = task;
		currentlyRenderingRequest = request;
		currentlyRenderingKeyPath = keyPath;
		actionStateCounter = localIdCounter = 0;
		actionStateMatchingIndex = -1;
		thenableIndexCounter = 0;
		thenableState = prevThenableState;
		for (request = Component(props, secondArg); didScheduleRenderPhaseUpdate;) didScheduleRenderPhaseUpdate = !1, actionStateCounter = localIdCounter = 0, actionStateMatchingIndex = -1, thenableIndexCounter = 0, numberOfReRenders += 1, workInProgressHook = null, request = Component(props, secondArg);
		resetHooksState();
		return request;
	}
	function finishFunctionComponent(request, task, keyPath, children, hasId, actionStateCount, actionStateMatchingIndex) {
		var didEmitActionStateMarkers = !1;
		if (0 !== actionStateCount && null !== request.formState) {
			var segment = task.blockedSegment;
			if (null !== segment) {
				didEmitActionStateMarkers = !0;
				segment = segment.chunks;
				for (var i = 0; i < actionStateCount; i++) i === actionStateMatchingIndex ? segment.push(formStateMarkerIsMatching) : segment.push(formStateMarkerIsNotMatching);
			}
		}
		actionStateCount = task.keyPath;
		task.keyPath = keyPath;
		hasId ? (keyPath = task.treeContext, task.treeContext = pushTreeContext(keyPath, 1, 0), renderNode(request, task, children, -1), task.treeContext = keyPath) : didEmitActionStateMarkers ? renderNode(request, task, children, -1) : renderNodeDestructive(request, task, children, -1);
		task.keyPath = actionStateCount;
	}
	function renderElement(request, task, keyPath, type, props, ref) {
		if ("function" === typeof type) if (type.prototype && type.prototype.isReactComponent) {
			var newProps = props;
			if ("ref" in props) {
				newProps = {};
				for (var propName in props) "ref" !== propName && (newProps[propName] = props[propName]);
			}
			var defaultProps = type.defaultProps;
			if (defaultProps) {
				newProps === props && (newProps = assign({}, newProps, props));
				for (var propName$45 in defaultProps) void 0 === newProps[propName$45] && (newProps[propName$45] = defaultProps[propName$45]);
			}
			var JSCompiler_inline_result = newProps;
			var context = emptyContextObject, contextType = type.contextType;
			"object" === typeof contextType && null !== contextType && (context = contextType._currentValue);
			var JSCompiler_inline_result$jscomp$0 = new type(JSCompiler_inline_result, context);
			var initialState = void 0 !== JSCompiler_inline_result$jscomp$0.state ? JSCompiler_inline_result$jscomp$0.state : null;
			JSCompiler_inline_result$jscomp$0.updater = classComponentUpdater;
			JSCompiler_inline_result$jscomp$0.props = JSCompiler_inline_result;
			JSCompiler_inline_result$jscomp$0.state = initialState;
			var internalInstance = {
				queue: [],
				replace: !1
			};
			JSCompiler_inline_result$jscomp$0._reactInternals = internalInstance;
			var contextType$jscomp$0 = type.contextType;
			JSCompiler_inline_result$jscomp$0.context = "object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 ? contextType$jscomp$0._currentValue : emptyContextObject;
			var getDerivedStateFromProps = type.getDerivedStateFromProps;
			if ("function" === typeof getDerivedStateFromProps) {
				var partialState = getDerivedStateFromProps(JSCompiler_inline_result, initialState);
				JSCompiler_inline_result$jscomp$0.state = null === partialState || void 0 === partialState ? initialState : assign({}, initialState, partialState);
			}
			if ("function" !== typeof type.getDerivedStateFromProps && "function" !== typeof JSCompiler_inline_result$jscomp$0.getSnapshotBeforeUpdate && ("function" === typeof JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount || "function" === typeof JSCompiler_inline_result$jscomp$0.componentWillMount)) {
				var oldState = JSCompiler_inline_result$jscomp$0.state;
				"function" === typeof JSCompiler_inline_result$jscomp$0.componentWillMount && JSCompiler_inline_result$jscomp$0.componentWillMount();
				"function" === typeof JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount && JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount();
				oldState !== JSCompiler_inline_result$jscomp$0.state && classComponentUpdater.enqueueReplaceState(JSCompiler_inline_result$jscomp$0, JSCompiler_inline_result$jscomp$0.state, null);
				if (null !== internalInstance.queue && 0 < internalInstance.queue.length) {
					var oldQueue = internalInstance.queue, oldReplace = internalInstance.replace;
					internalInstance.queue = null;
					internalInstance.replace = !1;
					if (oldReplace && 1 === oldQueue.length) JSCompiler_inline_result$jscomp$0.state = oldQueue[0];
					else {
						for (var nextState = oldReplace ? oldQueue[0] : JSCompiler_inline_result$jscomp$0.state, dontMutate = !0, i = oldReplace ? 1 : 0; i < oldQueue.length; i++) {
							var partial = oldQueue[i], partialState$jscomp$0 = "function" === typeof partial ? partial.call(JSCompiler_inline_result$jscomp$0, nextState, JSCompiler_inline_result, void 0) : partial;
							null != partialState$jscomp$0 && (dontMutate ? (dontMutate = !1, nextState = assign({}, nextState, partialState$jscomp$0)) : assign(nextState, partialState$jscomp$0));
						}
						JSCompiler_inline_result$jscomp$0.state = nextState;
					}
				} else internalInstance.queue = null;
			}
			var nextChildren = JSCompiler_inline_result$jscomp$0.render();
			if (request.aborted) throw null;
			var prevKeyPath = task.keyPath;
			task.keyPath = keyPath;
			renderNodeDestructive(request, task, nextChildren, -1);
			task.keyPath = prevKeyPath;
		} else {
			var value = renderWithHooks(request, task, keyPath, type, props, void 0);
			if (request.aborted) throw null;
			finishFunctionComponent(request, task, keyPath, value, 0 !== localIdCounter, actionStateCounter, actionStateMatchingIndex);
		}
		else if ("string" === typeof type) {
			var segment = task.blockedSegment;
			if (null === segment) {
				var children = props.children, prevContext = task.formatContext, prevKeyPath$jscomp$0 = task.keyPath;
				task.formatContext = getChildFormatContext(prevContext, type, props);
				task.keyPath = keyPath;
				renderNode(request, task, children, -1);
				task.formatContext = prevContext;
				task.keyPath = prevKeyPath$jscomp$0;
			} else {
				var children$42 = pushStartInstance(segment.chunks, type, props, request.resumableState, request.renderState, task.blockedPreamble, task.hoistableState, task.formatContext, segment.lastPushedText);
				segment.lastPushedText = !1;
				var prevContext$43 = task.formatContext, prevKeyPath$44 = task.keyPath;
				task.keyPath = keyPath;
				if (3 === (task.formatContext = getChildFormatContext(prevContext$43, type, props)).insertionMode) {
					var preambleSegment = createPendingSegment(request, 0, null, task.formatContext, !1, !1);
					segment.preambleChildren.push(preambleSegment);
					task.blockedSegment = preambleSegment;
					try {
						renderNode(request, task, children$42, -1), preambleSegment.lastPushedText && preambleSegment.textEmbedded && preambleSegment.chunks.push(textSeparator), preambleSegment.status = 1, finishedSegment(request, task.blockedBoundary, preambleSegment);
					} finally {
						task.blockedSegment = segment;
					}
				} else renderNode(request, task, children$42, -1);
				task.formatContext = prevContext$43;
				task.keyPath = prevKeyPath$44;
				a: {
					var target = segment.chunks, resumableState = request.resumableState;
					switch (type) {
						case "title":
						case "style":
						case "script":
						case "area":
						case "base":
						case "br":
						case "col":
						case "embed":
						case "hr":
						case "img":
						case "input":
						case "keygen":
						case "link":
						case "meta":
						case "param":
						case "source":
						case "track":
						case "wbr": break a;
						case "body":
							if (1 >= prevContext$43.insertionMode) {
								resumableState.hasBody = !0;
								break a;
							}
							break;
						case "html":
							if (0 === prevContext$43.insertionMode) {
								resumableState.hasHtml = !0;
								break a;
							}
							break;
						case "head": if (1 >= prevContext$43.insertionMode) break a;
					}
					target.push(endChunkForTag(type));
				}
				segment.lastPushedText = !1;
			}
		} else {
			switch (type) {
				case REACT_LEGACY_HIDDEN_TYPE:
				case REACT_STRICT_MODE_TYPE:
				case REACT_PROFILER_TYPE:
				case REACT_FRAGMENT_TYPE:
					var prevKeyPath$jscomp$1 = task.keyPath;
					task.keyPath = keyPath;
					renderNodeDestructive(request, task, props.children, -1);
					task.keyPath = prevKeyPath$jscomp$1;
					return;
				case REACT_ACTIVITY_TYPE:
					var segment$jscomp$0 = task.blockedSegment;
					if (null === segment$jscomp$0) {
						if ("hidden" !== props.mode) {
							var prevKeyPath$jscomp$2 = task.keyPath;
							task.keyPath = keyPath;
							renderNode(request, task, props.children, -1);
							task.keyPath = prevKeyPath$jscomp$2;
						}
					} else if ("hidden" !== props.mode) {
						segment$jscomp$0.chunks.push(startActivityBoundary);
						segment$jscomp$0.lastPushedText = !1;
						var prevKeyPath$47 = task.keyPath;
						task.keyPath = keyPath;
						renderNode(request, task, props.children, -1);
						task.keyPath = prevKeyPath$47;
						segment$jscomp$0.chunks.push(endActivityBoundary);
						segment$jscomp$0.lastPushedText = !1;
					}
					return;
				case REACT_SUSPENSE_LIST_TYPE:
					a: {
						var children$jscomp$0 = props.children, revealOrder = props.revealOrder;
						if ("independent" !== revealOrder && "together" !== revealOrder) {
							if (isArrayImpl(children$jscomp$0)) {
								renderSuspenseListRows(request, task, keyPath, children$jscomp$0, revealOrder);
								break a;
							}
							var iteratorFn = getIteratorFn(children$jscomp$0);
							if (iteratorFn) {
								var iterator = iteratorFn.call(children$jscomp$0);
								if (iterator) {
									var step = iterator.next();
									if (!step.done) {
										do
											step = iterator.next();
										while (!step.done);
										renderSuspenseListRows(request, task, keyPath, children$jscomp$0, revealOrder);
									}
									break a;
								}
							}
						}
						if ("together" === revealOrder) {
							var prevKeyPath$41 = task.keyPath, prevRow = task.row, newRow = task.row = createSuspenseListRow(null);
							newRow.boundaries = [];
							newRow.together = !0;
							task.keyPath = keyPath;
							renderNodeDestructive(request, task, children$jscomp$0, -1);
							0 === --newRow.pendingTasks && finishSuspenseListRow(request, newRow);
							task.keyPath = prevKeyPath$41;
							task.row = prevRow;
							null !== prevRow && 0 < newRow.pendingTasks && (prevRow.pendingTasks++, newRow.next = prevRow);
						} else {
							var prevKeyPath$jscomp$3 = task.keyPath;
							task.keyPath = keyPath;
							renderNodeDestructive(request, task, children$jscomp$0, -1);
							task.keyPath = prevKeyPath$jscomp$3;
						}
					}
					return;
				case REACT_VIEW_TRANSITION_TYPE:
					var prevContext$jscomp$0 = task.formatContext, prevKeyPath$jscomp$4 = task.keyPath;
					var resumableState$jscomp$0 = request.resumableState;
					if (null != props.name && "auto" !== props.name) var JSCompiler_inline_result$jscomp$2 = props.name;
					else JSCompiler_inline_result$jscomp$2 = makeId(resumableState$jscomp$0, getTreeId(task.treeContext), 0);
					var autoName = JSCompiler_inline_result$jscomp$2, resumableState$jscomp$1 = request.resumableState, update = getViewTransitionClassName(props.default, props.update), enter = getViewTransitionClassName(props.default, props.enter), exit = getViewTransitionClassName(props.default, props.exit), share = getViewTransitionClassName(props.default, props.share), name = props.name;
					update ??= "auto";
					enter ??= "auto";
					exit ??= "auto";
					if (null == name) {
						var parentViewTransition = prevContext$jscomp$0.viewTransition;
						null !== parentViewTransition ? (name = parentViewTransition.name, share = parentViewTransition.share) : (name = "auto", share = "none");
					} else share ??= "auto", prevContext$jscomp$0.tagScope & 4 && (resumableState$jscomp$1.instructions |= 128);
					prevContext$jscomp$0.tagScope & 8 ? resumableState$jscomp$1.instructions |= 128 : exit = "none";
					prevContext$jscomp$0.tagScope & 16 ? resumableState$jscomp$1.instructions |= 128 : enter = "none";
					var viewTransition = {
						update,
						enter,
						exit,
						share,
						parentEnter: "none",
						parentExit: "none",
						name,
						autoName,
						nameIdx: 0
					}, subtreeScope = prevContext$jscomp$0.tagScope & -25;
					subtreeScope = "none" !== update ? subtreeScope | 32 : subtreeScope & -33;
					"none" !== enter && (subtreeScope |= 64);
					task.formatContext = createFormatContext(prevContext$jscomp$0.insertionMode, prevContext$jscomp$0.selectedValue, subtreeScope, viewTransition);
					task.keyPath = keyPath;
					if (null != props.name && "auto" !== props.name) renderNodeDestructive(request, task, props.children, -1);
					else {
						var prevTreeContext = task.treeContext;
						task.treeContext = pushTreeContext(prevTreeContext, 1, 0);
						renderNode(request, task, props.children, -1);
						task.treeContext = prevTreeContext;
					}
					task.formatContext = prevContext$jscomp$0;
					task.keyPath = prevKeyPath$jscomp$4;
					return;
				case REACT_SCOPE_TYPE: throw Error("ReactDOMServer does not yet support scope components.");
				case REACT_SUSPENSE_TYPE:
					a: if (null !== task.replay) {
						var prevKeyPath$27 = task.keyPath, prevContext$28 = task.formatContext, prevRow$29 = task.row;
						task.keyPath = keyPath;
						task.formatContext = getSuspenseContentFormatContext(request.resumableState, prevContext$28);
						task.row = null;
						var content$30 = props.children;
						try {
							renderNode(request, task, content$30, -1);
						} finally {
							task.keyPath = prevKeyPath$27, task.formatContext = prevContext$28, task.row = prevRow$29;
						}
					} else {
						var prevKeyPath$jscomp$5 = task.keyPath, prevContext$jscomp$1 = task.formatContext, prevRow$jscomp$0 = task.row, parentBoundary = task.blockedBoundary, parentPreamble = task.blockedPreamble, parentHoistableState = task.hoistableState, parentSegment = task.blockedSegment, fallback = props.fallback, content = props.children, fallbackAbortSet = /* @__PURE__ */ new Set(), newBoundary = createSuspenseBoundary(request, task.row, fallbackAbortSet, 2 > task.formatContext.insertionMode ? {
							content: createPreambleState(),
							fallback: createPreambleState()
						} : null, !1), boundarySegment = createPendingSegment(request, parentSegment.chunks.length, newBoundary, task.formatContext, !1, !1);
						parentSegment.children.push(boundarySegment);
						parentSegment.lastPushedText = !1;
						var contentRootSegment = createPendingSegment(request, 0, null, task.formatContext, !1, !1);
						contentRootSegment.parentFlushed = !0;
						var trackedPostpones = request.trackedPostpones;
						if (null !== trackedPostpones) {
							var suspenseComponentStack = task.componentStack, fallbackKeyPath = [
								keyPath[0],
								"Suspense Fallback",
								keyPath[2]
							];
							if (null !== trackedPostpones) {
								var fallbackReplayNode = [
									fallbackKeyPath[1],
									fallbackKeyPath[2],
									[],
									null
								];
								trackedPostpones.workingMap.set(fallbackKeyPath, fallbackReplayNode);
								newBoundary.tracked = {
									contentKeyPath: keyPath,
									fallbackNode: fallbackReplayNode
								};
							}
							task.blockedSegment = boundarySegment;
							task.blockedPreamble = null === newBoundary.preamble ? null : newBoundary.preamble.fallback;
							task.keyPath = fallbackKeyPath;
							task.formatContext = getSuspenseFallbackFormatContext(request.resumableState, prevContext$jscomp$1);
							task.componentStack = replaceSuspenseComponentStackWithSuspenseFallbackStack(suspenseComponentStack);
							try {
								renderNode(request, task, fallback, -1), boundarySegment.lastPushedText && boundarySegment.textEmbedded && boundarySegment.chunks.push(textSeparator), boundarySegment.status = 1, finishedSegment(request, parentBoundary, boundarySegment);
							} catch (thrownValue) {
								throw boundarySegment.status = request.aborted ? 3 : 4, thrownValue;
							} finally {
								task.blockedSegment = parentSegment, task.blockedPreamble = parentPreamble, task.keyPath = prevKeyPath$jscomp$5, task.formatContext = prevContext$jscomp$1;
							}
							var suspendedPrimaryTask = createRenderTask(request, null, content, -1, newBoundary, contentRootSegment, null === newBoundary.preamble ? null : newBoundary.preamble.content, newBoundary.contentState, task.abortSet, keyPath, getSuspenseContentFormatContext(request.resumableState, task.formatContext), task.context, task.treeContext, null, suspenseComponentStack);
							pushComponentStack(suspendedPrimaryTask);
							request.pingedTasks.push(suspendedPrimaryTask);
						} else {
							task.blockedBoundary = newBoundary;
							task.blockedPreamble = null === newBoundary.preamble ? null : newBoundary.preamble.content;
							task.hoistableState = newBoundary.contentState;
							task.blockedSegment = contentRootSegment;
							task.keyPath = keyPath;
							task.formatContext = getSuspenseContentFormatContext(request.resumableState, prevContext$jscomp$1);
							task.row = null;
							try {
								if (renderNode(request, task, content, -1), contentRootSegment.lastPushedText && contentRootSegment.textEmbedded && contentRootSegment.chunks.push(textSeparator), contentRootSegment.status = 1, finishedSegment(request, newBoundary, contentRootSegment), queueCompletedSegment(newBoundary, contentRootSegment), 0 === newBoundary.pendingTasks && 0 === newBoundary.status) {
									if (newBoundary.status = 1, !isEligibleForOutlining(request, newBoundary)) {
										null !== prevRow$jscomp$0 && 0 === --prevRow$jscomp$0.pendingTasks && finishSuspenseListRow(request, prevRow$jscomp$0);
										0 === request.pendingRootTasks && task.blockedPreamble && preparePreamble(request);
										break a;
									}
								} else null !== prevRow$jscomp$0 && prevRow$jscomp$0.together && tryToResolveTogetherRow(request, prevRow$jscomp$0);
							} catch (thrownValue$31) {
								newBoundary.status = 4;
								if (request.aborted) {
									contentRootSegment.status = 3;
									var error = request.fatalError;
								} else contentRootSegment.status = 4, error = thrownValue$31;
								var thrownInfo = getThrownInfo(task.componentStack);
								newBoundary.errorDigest = logRecoverableError(request, error, thrownInfo);
								untrackBoundary(request, newBoundary);
							} finally {
								task.blockedBoundary = parentBoundary, task.blockedPreamble = parentPreamble, task.hoistableState = parentHoistableState, task.blockedSegment = parentSegment, task.keyPath = prevKeyPath$jscomp$5, task.formatContext = prevContext$jscomp$1, task.row = prevRow$jscomp$0;
							}
							var suspendedFallbackTask = createRenderTask(request, null, fallback, -1, parentBoundary, boundarySegment, null === newBoundary.preamble ? null : newBoundary.preamble.fallback, newBoundary.fallbackState, fallbackAbortSet, [
								keyPath[0],
								"Suspense Fallback",
								keyPath[2]
							], getSuspenseFallbackFormatContext(request.resumableState, task.formatContext), task.context, task.treeContext, task.row, replaceSuspenseComponentStackWithSuspenseFallbackStack(task.componentStack));
							pushComponentStack(suspendedFallbackTask);
							request.pingedTasks.push(suspendedFallbackTask);
						}
					}
					return;
			}
			if ("object" === typeof type && null !== type) switch (type.$$typeof) {
				case REACT_FORWARD_REF_TYPE:
					if ("ref" in props) {
						var propsWithoutRef = {};
						for (var key in props) "ref" !== key && (propsWithoutRef[key] = props[key]);
					} else propsWithoutRef = props;
					finishFunctionComponent(request, task, keyPath, renderWithHooks(request, task, keyPath, type.render, propsWithoutRef, ref), 0 !== localIdCounter, actionStateCounter, actionStateMatchingIndex);
					return;
				case REACT_MEMO_TYPE:
					renderElement(request, task, keyPath, type.type, props, ref);
					return;
				case REACT_CONTEXT_TYPE:
					var children$jscomp$2 = props.children, prevKeyPath$jscomp$6 = task.keyPath, nextValue = props.value;
					var prevValue = type._currentValue;
					type._currentValue = nextValue;
					var prevNode = currentActiveSnapshot, newNode = {
						parent: prevNode,
						depth: null === prevNode ? 0 : prevNode.depth + 1,
						context: type,
						parentValue: prevValue,
						value: nextValue
					};
					currentActiveSnapshot = newNode;
					task.context = newNode;
					task.keyPath = keyPath;
					renderNodeDestructive(request, task, children$jscomp$2, -1);
					var prevSnapshot = currentActiveSnapshot;
					if (null === prevSnapshot) throw Error("Tried to pop a Context at the root of the app. This is a bug in React.");
					prevSnapshot.context._currentValue = prevSnapshot.parentValue;
					task.context = currentActiveSnapshot = prevSnapshot.parent;
					task.keyPath = prevKeyPath$jscomp$6;
					return;
				case REACT_CONSUMER_TYPE:
					var newChildren = (0, props.children)(type._context._currentValue), prevKeyPath$jscomp$7 = task.keyPath;
					task.keyPath = keyPath;
					renderNodeDestructive(request, task, newChildren, -1);
					task.keyPath = prevKeyPath$jscomp$7;
					return;
				case REACT_LAZY_TYPE:
					var Component = (0, type._init)(type._payload);
					if (request.aborted) throw null;
					renderElement(request, task, keyPath, Component, props, ref);
					return;
			}
			throw Error("Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: " + ((null == type ? type : typeof type) + "."));
		}
	}
	function resumeNode(request, task, segmentId, node, childIndex) {
		var prevReplay = task.replay, blockedBoundary = task.blockedBoundary, resumedSegment = createPendingSegment(request, 0, null, task.formatContext, !1, !1);
		resumedSegment.id = segmentId;
		resumedSegment.parentFlushed = !0;
		try {
			task.replay = null, task.blockedSegment = resumedSegment, renderNode(request, task, node, childIndex), resumedSegment.status = 1, finishedSegment(request, blockedBoundary, resumedSegment), null === blockedBoundary ? request.completedRootSegment = resumedSegment : (queueCompletedSegment(blockedBoundary, resumedSegment), blockedBoundary.parentFlushed && request.partialBoundaries.push(blockedBoundary));
		} finally {
			task.replay = prevReplay, task.blockedSegment = null;
		}
	}
	function renderNodeDestructive(request, task, node, childIndex) {
		null !== task.replay && "number" === typeof task.replay.slots ? resumeNode(request, task, task.replay.slots, node, childIndex) : (task.node = node, task.childIndex = childIndex, node = task.componentStack, pushComponentStack(task), retryNode(request, task), task.componentStack = node);
	}
	function retryNode(request, task) {
		var node = task.node, childIndex = task.childIndex;
		if (null !== node) {
			if ("object" === typeof node) {
				switch (node.$$typeof) {
					case REACT_ELEMENT_TYPE:
						var type = node.type, key = node.key, props = node.props;
						node = props.ref;
						var ref = void 0 !== node ? node : null, name = getComponentNameFromType(type), keyOrIndex = null == key || key === REACT_OPTIMISTIC_KEY ? -1 === childIndex ? 0 : childIndex : key;
						key = [
							task.keyPath,
							name,
							keyOrIndex
						];
						if (null !== task.replay) a: {
							var replay = task.replay;
							childIndex = replay.nodes;
							for (node = 0; node < childIndex.length; node++) {
								var node$jscomp$0 = childIndex[node];
								if (keyOrIndex === node$jscomp$0[1]) {
									if (4 === node$jscomp$0.length) {
										if (null !== name && name !== node$jscomp$0[0]) throw Error("Expected the resume to render <" + node$jscomp$0[0] + "> in this slot but instead it rendered <" + name + ">. The tree doesn't match so React will fallback to client rendering.");
										var childNodes = node$jscomp$0[2], childSlots = node$jscomp$0[3], currentNode = task.node;
										task.replay = {
											nodes: childNodes,
											slots: childSlots,
											pendingTasks: 1
										};
										try {
											renderElement(request, task, key, type, props, ref);
											if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length) throw Error("Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering.");
											task.replay.pendingTasks--;
										} catch (x) {
											if ("object" === typeof x && null !== x && (x === SuspenseException || "function" === typeof x.then || "Maximum call stack size exceeded" === x.message)) throw task.node === currentNode ? task.replay = replay : childIndex.splice(node, 1), x;
											task.replay.pendingTasks--;
											key = getThrownInfo(task.componentStack);
											currentNode = request;
											props = task.blockedBoundary;
											request = request.aborted ? request.fatalError : x;
											key = logRecoverableError(currentNode, request, key);
											abortRemainingReplayNodes(currentNode, props, childNodes, childSlots, request, key);
										}
										task.replay = replay;
									} else {
										if (type !== REACT_SUSPENSE_TYPE) throw Error("Expected the resume to render <Suspense> in this slot but instead it rendered <" + (getComponentNameFromType(type) || "Unknown") + ">. The tree doesn't match so React will fallback to client rendering.");
										b: {
											replay = node$jscomp$0[5];
											type = node$jscomp$0[2];
											ref = node$jscomp$0[3];
											name = null === node$jscomp$0[4] ? [] : node$jscomp$0[4][2];
											node$jscomp$0 = null === node$jscomp$0[4] ? null : node$jscomp$0[4][3];
											keyOrIndex = task.keyPath;
											var prevContext = task.formatContext, prevRow = task.row, previousReplaySet = task.replay, parentBoundary = task.blockedBoundary, parentHoistableState = task.hoistableState, content = props.children;
											props = props.fallback;
											var fallbackAbortSet = /* @__PURE__ */ new Set(), resumedBoundary = createSuspenseBoundary(request, task.row, fallbackAbortSet, 2 > task.formatContext.insertionMode ? {
												content: createPreambleState(),
												fallback: createPreambleState()
											} : null, !1);
											resumedBoundary.parentFlushed = !0;
											resumedBoundary.rootSegmentID = replay;
											task.blockedBoundary = resumedBoundary;
											task.hoistableState = resumedBoundary.contentState;
											task.keyPath = key;
											task.formatContext = getSuspenseContentFormatContext(request.resumableState, prevContext);
											task.row = null;
											task.replay = {
												nodes: type,
												slots: ref,
												pendingTasks: 1
											};
											try {
												renderNode(request, task, content, -1);
												if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length) throw Error("Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering.");
												task.replay.pendingTasks--;
												if (0 === resumedBoundary.pendingTasks && 0 === resumedBoundary.status) {
													resumedBoundary.status = 1;
													request.completedBoundaries.push(resumedBoundary);
													break b;
												}
											} catch (thrownValue) {
												resumedBoundary.status = 4, childNodes = request.aborted ? request.fatalError : thrownValue, childSlots = getThrownInfo(task.componentStack), currentNode = logRecoverableError(request, childNodes, childSlots), resumedBoundary.errorDigest = currentNode, task.replay.pendingTasks--, request.clientRenderedBoundaries.push(resumedBoundary);
											} finally {
												task.blockedBoundary = parentBoundary, task.hoistableState = parentHoistableState, task.replay = previousReplaySet, task.keyPath = keyOrIndex, task.formatContext = prevContext, task.row = prevRow;
											}
											childNodes = createReplayTask(request, null, {
												nodes: name,
												slots: node$jscomp$0,
												pendingTasks: 0
											}, props, -1, parentBoundary, resumedBoundary.fallbackState, fallbackAbortSet, [
												key[0],
												"Suspense Fallback",
												key[2]
											], getSuspenseFallbackFormatContext(request.resumableState, task.formatContext), task.context, task.treeContext, task.row, replaceSuspenseComponentStackWithSuspenseFallbackStack(task.componentStack));
											pushComponentStack(childNodes);
											request.pingedTasks.push(childNodes);
										}
									}
									childIndex.splice(node, 1);
									break a;
								}
							}
						}
						else renderElement(request, task, key, type, props, ref);
						return;
					case REACT_PORTAL_TYPE: throw Error("Portals are not currently supported by the server renderer. Render them conditionally so that they only appear on the client render.");
					case REACT_LAZY_TYPE:
						childNodes = node._init;
						node = childNodes(node._payload);
						if (request.aborted) throw null;
						renderNodeDestructive(request, task, node, childIndex);
						return;
				}
				if (isArrayImpl(node)) {
					renderChildrenArray(request, task, node, childIndex);
					return;
				}
				if (childNodes = getIteratorFn(node)) {
					if (childNodes = childNodes.call(node)) {
						node = childNodes.next();
						if (!node.done) {
							childSlots = [];
							do
								childSlots.push(node.value), node = childNodes.next();
							while (!node.done);
							renderChildrenArray(request, task, childSlots, childIndex);
						}
						return;
					}
				}
				if ("function" === typeof node.then) return task.thenableState = null, renderNodeDestructive(request, task, unwrapThenable(node), childIndex);
				if (node.$$typeof === REACT_CONTEXT_TYPE) return renderNodeDestructive(request, task, node._currentValue, childIndex);
				childIndex = Object.prototype.toString.call(node);
				throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === childIndex ? "object with keys {" + Object.keys(node).join(", ") + "}" : childIndex) + "). If you meant to render a collection of children, use an array instead.");
			}
			if ("string" === typeof node) childIndex = task.blockedSegment, null !== childIndex && (childIndex.lastPushedText = pushTextInstance(childIndex.chunks, node, request.renderState, childIndex.lastPushedText));
			else if ("number" === typeof node || "bigint" === typeof node) childIndex = task.blockedSegment, null !== childIndex && (childIndex.lastPushedText = pushTextInstance(childIndex.chunks, "" + node, request.renderState, childIndex.lastPushedText));
		}
	}
	function renderChildrenArray(request, task, children, childIndex) {
		var prevKeyPath = task.keyPath;
		if (-1 !== childIndex && (task.keyPath = [
			task.keyPath,
			"Fragment",
			childIndex
		], null !== task.replay)) {
			for (var replay = task.replay, replayNodes = replay.nodes, j = 0; j < replayNodes.length; j++) {
				var node = replayNodes[j];
				if (node[1] === childIndex) {
					childIndex = node[2];
					node = node[3];
					task.replay = {
						nodes: childIndex,
						slots: node,
						pendingTasks: 1
					};
					try {
						renderChildrenArray(request, task, children, -1);
						if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length) throw Error("Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering.");
						task.replay.pendingTasks--;
					} catch (x) {
						if ("object" === typeof x && null !== x && (x === SuspenseException || "function" === typeof x.then)) throw x;
						task.replay.pendingTasks--;
						var thrownInfo = getThrownInfo(task.componentStack);
						children = request;
						var boundary = task.blockedBoundary;
						request = request.aborted ? request.fatalError : x;
						thrownInfo = logRecoverableError(children, request, thrownInfo);
						abortRemainingReplayNodes(children, boundary, childIndex, node, request, thrownInfo);
					}
					task.replay = replay;
					replayNodes.splice(j, 1);
					break;
				}
			}
			task.keyPath = prevKeyPath;
			return;
		}
		replay = task.treeContext;
		replayNodes = children.length;
		if (null !== task.replay && (j = task.replay.slots, null !== j && "object" === typeof j)) {
			for (childIndex = 0; childIndex < replayNodes; childIndex++) node = children[childIndex], task.treeContext = pushTreeContext(replay, replayNodes, childIndex), boundary = j[childIndex], "number" === typeof boundary ? (resumeNode(request, task, boundary, node, childIndex), delete j[childIndex]) : renderNode(request, task, node, childIndex);
			task.treeContext = replay;
			task.keyPath = prevKeyPath;
			return;
		}
		for (j = 0; j < replayNodes; j++) childIndex = children[j], task.treeContext = pushTreeContext(replay, replayNodes, j), renderNode(request, task, childIndex, j);
		task.treeContext = replay;
		task.keyPath = prevKeyPath;
	}
	function trackPostponedBoundary(request, trackedPostpones, boundary) {
		boundary.status = 5;
		boundary.rootSegmentID = request.nextSegmentId++;
		var tracked = boundary.tracked;
		if (null === tracked) throw Error("It should not be possible to postpone at the root. This is a bug in React.");
		request = tracked.contentKeyPath;
		if (null === request) throw Error("It should not be possible to postpone at the root. This is a bug in React.");
		tracked = tracked.fallbackNode;
		var children = [], boundaryNode = trackedPostpones.workingMap.get(request);
		if (void 0 === boundaryNode) return boundary = [
			request[1],
			request[2],
			children,
			null,
			tracked,
			boundary.rootSegmentID
		], trackedPostpones.workingMap.set(request, boundary), addToReplayParent(boundary, request[0], trackedPostpones), boundary;
		boundaryNode[4] = tracked;
		boundaryNode[5] = boundary.rootSegmentID;
		return boundaryNode;
	}
	function trackPostpone(request, trackedPostpones, task, segment) {
		segment.status = 5;
		var keyPath = task.keyPath, boundary = task.blockedBoundary;
		if (null === boundary) segment.id = request.nextSegmentId++, trackedPostpones.rootSlots = segment.id, null !== request.completedRootSegment && (request.completedRootSegment.status = 5);
		else {
			if (null !== boundary && 0 === boundary.status) {
				var boundaryNode = trackPostponedBoundary(request, trackedPostpones, boundary);
				if (null !== boundary.tracked && boundary.tracked.contentKeyPath === keyPath && -1 === task.childIndex) {
					-1 === segment.id && (segment.id = segment.parentFlushed ? boundary.rootSegmentID : request.nextSegmentId++);
					boundaryNode[3] = segment.id;
					return;
				}
			}
			-1 === segment.id && (segment.id = segment.parentFlushed && null !== boundary ? boundary.rootSegmentID : request.nextSegmentId++);
			if (-1 === task.childIndex) null === keyPath ? trackedPostpones.rootSlots = segment.id : (task = trackedPostpones.workingMap.get(keyPath), void 0 === task ? (task = [
				keyPath[1],
				keyPath[2],
				[],
				segment.id
			], addToReplayParent(task, keyPath[0], trackedPostpones)) : task[3] = segment.id);
			else {
				if (null === keyPath) {
					if (request = trackedPostpones.rootSlots, null === request) request = trackedPostpones.rootSlots = {};
					else if ("number" === typeof request) throw Error("It should not be possible to postpone both at the root of an element as well as a slot below. This is a bug in React.");
				} else if (boundary = trackedPostpones.workingMap, boundaryNode = boundary.get(keyPath), void 0 === boundaryNode) request = {}, boundaryNode = [
					keyPath[1],
					keyPath[2],
					[],
					request
				], boundary.set(keyPath, boundaryNode), addToReplayParent(boundaryNode, keyPath[0], trackedPostpones);
				else if (request = boundaryNode[3], null === request) request = boundaryNode[3] = {};
				else if ("number" === typeof request) throw Error("It should not be possible to postpone both at the root of an element as well as a slot below. This is a bug in React.");
				request[task.childIndex] = segment.id;
			}
		}
	}
	function untrackBoundary(request, boundary) {
		request = request.trackedPostpones;
		null !== request && (boundary = boundary.tracked, null !== boundary && (boundary = boundary.contentKeyPath, null !== boundary && (request = request.workingMap.get(boundary), void 0 !== request && (request.length = 4, request[2] = [], request[3] = null))));
	}
	function spawnNewSuspendedReplayTask(request, task, thenableState) {
		return createReplayTask(request, thenableState, task.replay, task.node, task.childIndex, task.blockedBoundary, task.hoistableState, task.abortSet, task.keyPath, task.formatContext, task.context, task.treeContext, task.row, task.componentStack);
	}
	function spawnNewSuspendedRenderTask(request, task, thenableState) {
		var segment = task.blockedSegment, newSegment = createPendingSegment(request, segment.chunks.length, null, task.formatContext, segment.lastPushedText, !0);
		segment.children.push(newSegment);
		segment.lastPushedText = !1;
		return createRenderTask(request, thenableState, task.node, task.childIndex, task.blockedBoundary, newSegment, task.blockedPreamble, task.hoistableState, task.abortSet, task.keyPath, task.formatContext, task.context, task.treeContext, task.row, task.componentStack);
	}
	function renderNode(request, task, node, childIndex) {
		var previousFormatContext = task.formatContext, previousContext = task.context, previousKeyPath = task.keyPath, previousTreeContext = task.treeContext, previousComponentStack = task.componentStack, segment = task.blockedSegment;
		if (null === segment) {
			segment = task.replay;
			try {
				return renderNodeDestructive(request, task, node, childIndex);
			} catch (thrownValue) {
				if (resetHooksState(), node = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue, !request.aborted && "object" === typeof node && null !== node) {
					if ("function" === typeof node.then) {
						childIndex = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
						request = spawnNewSuspendedReplayTask(request, task, childIndex).ping;
						node.then(request.resolve, request.reject);
						task.formatContext = previousFormatContext;
						task.context = previousContext;
						task.keyPath = previousKeyPath;
						task.treeContext = previousTreeContext;
						task.componentStack = previousComponentStack;
						task.replay = segment;
						switchContext(previousContext);
						return;
					}
					if ("Maximum call stack size exceeded" === node.message) {
						node = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
						node = spawnNewSuspendedReplayTask(request, task, node);
						request.pingedTasks.push(node);
						task.formatContext = previousFormatContext;
						task.context = previousContext;
						task.keyPath = previousKeyPath;
						task.treeContext = previousTreeContext;
						task.componentStack = previousComponentStack;
						task.replay = segment;
						switchContext(previousContext);
						return;
					}
				}
			}
		} else {
			var childrenLength = segment.children.length, chunkLength = segment.chunks.length;
			try {
				return renderNodeDestructive(request, task, node, childIndex);
			} catch (thrownValue$64) {
				if (resetHooksState(), segment.children.length = childrenLength, segment.chunks.length = chunkLength, node = thrownValue$64 === SuspenseException ? getSuspendedThenable() : thrownValue$64, !request.aborted && "object" === typeof node && null !== node) {
					if ("function" === typeof node.then) {
						segment = node;
						node = thrownValue$64 === SuspenseException ? getThenableStateAfterSuspending() : null;
						request = spawnNewSuspendedRenderTask(request, task, node).ping;
						segment.then(request.resolve, request.reject);
						task.formatContext = previousFormatContext;
						task.context = previousContext;
						task.keyPath = previousKeyPath;
						task.treeContext = previousTreeContext;
						task.componentStack = previousComponentStack;
						switchContext(previousContext);
						return;
					}
					if ("Maximum call stack size exceeded" === node.message) {
						segment = thrownValue$64 === SuspenseException ? getThenableStateAfterSuspending() : null;
						segment = spawnNewSuspendedRenderTask(request, task, segment);
						request.pingedTasks.push(segment);
						task.formatContext = previousFormatContext;
						task.context = previousContext;
						task.keyPath = previousKeyPath;
						task.treeContext = previousTreeContext;
						task.componentStack = previousComponentStack;
						switchContext(previousContext);
						return;
					}
				}
			}
		}
		task.formatContext = previousFormatContext;
		task.context = previousContext;
		task.keyPath = previousKeyPath;
		task.treeContext = previousTreeContext;
		switchContext(previousContext);
		throw node;
	}
	function abortTaskSoft(task) {
		var boundary = task.blockedBoundary, segment = task.blockedSegment;
		null !== segment && (segment.status = 3, finishedTask(this, boundary, task.row, segment));
	}
	function abortRemainingReplayNodes(request$jscomp$0, boundary, nodes, slots, error, errorDigest$jscomp$0) {
		for (var i = 0; i < nodes.length; i++) {
			var node = nodes[i];
			if (4 === node.length) abortRemainingReplayNodes(request$jscomp$0, boundary, node[2], node[3], error, errorDigest$jscomp$0);
			else {
				node = node[5];
				var request = request$jscomp$0, errorDigest = errorDigest$jscomp$0, resumedBoundary = createSuspenseBoundary(request, null, /* @__PURE__ */ new Set(), null, !1);
				resumedBoundary.parentFlushed = !0;
				resumedBoundary.rootSegmentID = node;
				resumedBoundary.status = 4;
				resumedBoundary.errorDigest = errorDigest;
				resumedBoundary.parentFlushed && request.clientRenderedBoundaries.push(resumedBoundary);
			}
		}
		nodes.length = 0;
		if (null !== slots) {
			if (null === boundary) throw Error("We should not have any resumable nodes in the shell. This is a bug in React.");
			4 !== boundary.status && (boundary.status = 4, boundary.errorDigest = errorDigest$jscomp$0, boundary.parentFlushed && request$jscomp$0.clientRenderedBoundaries.push(boundary));
			if ("object" === typeof slots) for (var index in slots) delete slots[index];
		}
	}
	function abortTask(task, request) {
		if (task !== request.currentTask) {
			var boundary = task.blockedBoundary;
			task = task.blockedSegment;
			null !== task && (task.status = 3);
			null !== boundary && boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
				return abortTask(fallbackTask, request);
			});
		}
	}
	function finishAbortedTask(task, request, error) {
		if (task !== request.currentTask) {
			var boundary = task.blockedBoundary, segment = task.blockedSegment;
			if (null === segment || 3 === segment.status) {
				var errorInfo = getThrownInfo(task.componentStack), isRecoverableReason = isRecoverableError(error);
				if (null === boundary) {
					boundary = task.replay;
					if (null === boundary) {
						isRecoverableReason || null === request.trackedPostpones || null === segment ? isRecoverableReason ? (task = cloneRecoverableErrorAsFatal(error), logRecoverableError(request, task, errorInfo), 12 !== request.status && 13 !== request.status && fatalError(request, task)) : (logRecoverableError(request, error, errorInfo), 12 !== request.status && 13 !== request.status && fatalError(request, error)) : (boundary = request.trackedPostpones, logRecoverableError(request, error, errorInfo), trackPostpone(request, boundary, task, segment), finishedTask(request, null, task.row, segment));
						return;
					}
					12 !== request.status && 13 !== request.status && (boundary.pendingTasks--, 0 === boundary.pendingTasks && 0 < boundary.nodes.length && (errorInfo = logRecoverableError(request, error, errorInfo), abortRemainingReplayNodes(request, null, boundary.nodes, boundary.slots, error, errorInfo)), request.pendingRootTasks--, 0 === request.pendingRootTasks && completeShell(request));
				} else {
					var trackedPostpones$65 = request.trackedPostpones;
					if (4 !== boundary.status) {
						if (!isRecoverableReason && null !== trackedPostpones$65 && null !== segment) return logRecoverableError(request, error, errorInfo), trackPostpone(request, trackedPostpones$65, task, segment), boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
							return finishAbortedTask(fallbackTask, request, error);
						}), boundary.fallbackAbortableTasks.clear(), finishedTask(request, boundary, task.row, segment);
						boundary.status = 4;
						errorInfo = logRecoverableError(request, error, errorInfo);
						boundary.errorDigest = errorInfo;
						untrackBoundary(request, boundary);
						boundary.parentFlushed && request.clientRenderedBoundaries.push(boundary);
					}
					boundary.pendingTasks--;
					errorInfo = boundary.row;
					null !== errorInfo && 0 === --errorInfo.pendingTasks && finishSuspenseListRow(request, errorInfo);
					boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
						return finishAbortedTask(fallbackTask, request, error);
					});
					boundary.fallbackAbortableTasks.clear();
				}
				task = task.row;
				null !== task && 0 === --task.pendingTasks && finishSuspenseListRow(request, task);
				request.allPendingTasks--;
				0 === request.allPendingTasks && completeAll(request);
			}
		}
	}
	function safelyEmitEarlyPreloads(request, shellComplete) {
		try {
			var renderState = request.renderState, onHeaders = renderState.onHeaders;
			if (onHeaders) {
				var headers = renderState.headers;
				if (headers) {
					renderState.headers = null;
					var linkHeader = headers.preconnects;
					headers.fontPreloads && (linkHeader && (linkHeader += ", "), linkHeader += headers.fontPreloads);
					headers.highImagePreloads && (linkHeader && (linkHeader += ", "), linkHeader += headers.highImagePreloads);
					if (!shellComplete) {
						var queueIter = renderState.styles.values(), queueStep = queueIter.next();
						b: for (; 0 < headers.remainingCapacity && !queueStep.done; queueStep = queueIter.next()) for (var sheetIter = queueStep.value.sheets.values(), sheetStep = sheetIter.next(); 0 < headers.remainingCapacity && !sheetStep.done; sheetStep = sheetIter.next()) {
							var sheet = sheetStep.value, props = sheet.props, key = props.href, props$jscomp$0 = sheet.props, header = getPreloadAsHeader(props$jscomp$0.href, "style", {
								crossOrigin: props$jscomp$0.crossOrigin,
								integrity: props$jscomp$0.integrity,
								nonce: props$jscomp$0.nonce,
								type: props$jscomp$0.type,
								fetchPriority: props$jscomp$0.fetchPriority,
								referrerPolicy: props$jscomp$0.referrerPolicy,
								media: props$jscomp$0.media
							});
							if (0 <= (headers.remainingCapacity -= header.length + 2)) renderState.resets.style[key] = PRELOAD_NO_CREDS, linkHeader && (linkHeader += ", "), linkHeader += header, renderState.resets.style[key] = "string" === typeof props.crossOrigin || "string" === typeof props.integrity ? [props.crossOrigin, props.integrity] : PRELOAD_NO_CREDS;
							else break b;
						}
					}
					linkHeader ? onHeaders({ Link: linkHeader }) : onHeaders({});
				}
			}
		} catch (error) {
			logRecoverableError(request, error, {});
		}
	}
	function completeShell(request) {
		null === request.trackedPostpones && safelyEmitEarlyPreloads(request, !0);
		null === request.trackedPostpones && preparePreamble(request);
		request = request.onShellReady;
		request();
	}
	function completeAll(request) {
		safelyEmitEarlyPreloads(request, null === request.trackedPostpones ? !0 : null === request.completedRootSegment || 5 !== request.completedRootSegment.status);
		preparePreamble(request);
		request = request.onAllReady;
		request();
	}
	function queueCompletedSegment(boundary, segment) {
		if (0 === segment.chunks.length && 1 === segment.children.length && null === segment.children[0].boundary && -1 === segment.children[0].id) {
			var childSegment = segment.children[0];
			childSegment.id = segment.id;
			childSegment.parentFlushed = !0;
			1 !== childSegment.status && 3 !== childSegment.status && 4 !== childSegment.status || queueCompletedSegment(boundary, childSegment);
		} else boundary.completedSegments.push(segment);
	}
	function finishedSegment(request, boundary, segment) {
		if (null !== byteLengthOfChunk) {
			segment = segment.chunks;
			for (var segmentByteSize = 0, i = 0; i < segment.length; i++) segmentByteSize += byteLengthOfChunk(segment[i]);
			null === boundary ? request.byteSize += segmentByteSize : boundary.byteSize += segmentByteSize;
		}
	}
	function finishedTask(request, boundary, row, segment) {
		null !== row && (0 === --row.pendingTasks ? finishSuspenseListRow(request, row) : row.together && tryToResolveTogetherRow(request, row));
		request.allPendingTasks--;
		if (null === boundary) {
			if (null !== segment && segment.parentFlushed) {
				if (null !== request.completedRootSegment) throw Error("There can only be one root segment. This is a bug in React.");
				request.completedRootSegment = segment;
			}
			request.pendingRootTasks--;
			0 === request.pendingRootTasks && completeShell(request);
		} else if (boundary.pendingTasks--, 4 !== boundary.status) if (0 === boundary.pendingTasks) {
			if (0 === boundary.status && (boundary.status = 1), null !== segment && segment.parentFlushed && (1 === segment.status || 3 === segment.status) && queueCompletedSegment(boundary, segment), boundary.parentFlushed && request.completedBoundaries.push(boundary), 1 === boundary.status) row = boundary.row, null !== row && hoistHoistables(row.hoistables, boundary.contentState), isEligibleForOutlining(request, boundary) || (request.allPendingTasks++, boundary.fallbackAbortableTasks.forEach(abortTaskSoft, request), boundary.fallbackAbortableTasks.clear(), null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row), request.allPendingTasks--), 0 === request.pendingRootTasks && null === request.trackedPostpones && null !== boundary.preamble && preparePreamble(request);
			else if (5 === boundary.status && (boundary = boundary.row, null !== boundary)) {
				if (null !== request.trackedPostpones) {
					row = request.trackedPostpones;
					var postponedRow = boundary.next;
					if (null !== postponedRow && (segment = postponedRow.boundaries, null !== segment)) for (postponedRow.boundaries = null, postponedRow = 0; postponedRow < segment.length; postponedRow++) {
						var postponedBoundary = segment[postponedRow];
						trackPostponedBoundary(request, row, postponedBoundary);
						finishedTask(request, postponedBoundary, null, null);
					}
				}
				request.allPendingTasks++;
				0 === --boundary.pendingTasks && finishSuspenseListRow(request, boundary);
				request.allPendingTasks--;
			}
		} else null === segment || !segment.parentFlushed || 1 !== segment.status && 3 !== segment.status || (queueCompletedSegment(boundary, segment), 1 === boundary.completedSegments.length && boundary.parentFlushed && request.partialBoundaries.push(boundary)), boundary = boundary.row, null !== boundary && boundary.together && tryToResolveTogetherRow(request, boundary);
		0 === request.allPendingTasks && completeAll(request);
	}
	function performWork(request$jscomp$1) {
		if (!(request$jscomp$1.aborted || 11 < request$jscomp$1.status)) {
			var prevContext = currentActiveSnapshot, prevDispatcher = ReactSharedInternals.H;
			ReactSharedInternals.H = HooksDispatcher;
			var prevAsyncDispatcher = ReactSharedInternals.A;
			ReactSharedInternals.A = DefaultAsyncDispatcher;
			var prevRequest = currentRequest;
			currentRequest = request$jscomp$1;
			var prevResumableState = currentResumableState;
			currentResumableState = request$jscomp$1.resumableState;
			try {
				var pingedTasks = request$jscomp$1.pingedTasks, i = 0;
				for (; i < pingedTasks.length; i++) {
					var task = pingedTasks[i], request = request$jscomp$1, segment = task.blockedSegment;
					if (null === segment) {
						a: if (0 !== task.replay.pendingTasks) {
							var prevTask = request.currentTask;
							request.currentTask = task;
							switchContext(task.context);
							var startNode = task.node;
							try {
								"number" === typeof task.replay.slots ? resumeNode(request, task, task.replay.slots, task.node, task.childIndex) : retryNode(request, task);
								if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length) throw Error("Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering.");
								task.replay.pendingTasks--;
								task.abortSet.delete(task);
								finishedTask(request, task.blockedBoundary, task.row, null);
							} catch (thrownValue) {
								resetHooksState();
								var x = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue;
								if (request.aborted) {
									thrownValue === SuspenseException && (task.thenableState = getThenableStateAfterSuspending());
									request.currentTask = prevTask;
									var request$jscomp$0 = request;
									abortTask(task, request$jscomp$0);
									task.abortSet.delete(task);
									finishAbortedTask(task, request$jscomp$0, request$jscomp$0.fatalError);
								} else {
									if ("object" === typeof x && null !== x) {
										if ("function" === typeof x.then) {
											var ping = task.ping;
											x.then(ping.resolve, ping.reject);
											task.thenableState = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
											break a;
										}
										if ("Maximum call stack size exceeded" === x.message && task.node !== startNode) {
											task.thenableState = null;
											request.pingedTasks.push(task);
											break a;
										}
									}
									task.replay.pendingTasks--;
									task.abortSet.delete(task);
									var errorInfo = getThrownInfo(task.componentStack);
									request$jscomp$0 = request;
									var boundary = task.blockedBoundary, error$jscomp$0 = request.aborted ? request.fatalError : x, replayNodes = task.replay.nodes, resumeSlots = task.replay.slots, errorDigest = logRecoverableError(request$jscomp$0, error$jscomp$0, errorInfo);
									abortRemainingReplayNodes(request$jscomp$0, boundary, replayNodes, resumeSlots, error$jscomp$0, errorDigest);
									request.pendingRootTasks--;
									0 === request.pendingRootTasks && completeShell(request);
									request.allPendingTasks--;
									0 === request.allPendingTasks && completeAll(request);
								}
							} finally {
								request.currentTask = prevTask;
							}
						}
					} else a: if (request$jscomp$0 = segment, 0 === request$jscomp$0.status) {
						var prevTask$jscomp$0 = request.currentTask;
						request.currentTask = task;
						switchContext(task.context);
						var childrenLength = request$jscomp$0.children.length, chunkLength = request$jscomp$0.chunks.length, startNode$jscomp$0 = task.node;
						try {
							retryNode(request, task), request$jscomp$0.lastPushedText && request$jscomp$0.textEmbedded && request$jscomp$0.chunks.push(textSeparator), task.abortSet.delete(task), request$jscomp$0.status = 1, finishedSegment(request, task.blockedBoundary, request$jscomp$0), finishedTask(request, task.blockedBoundary, task.row, request$jscomp$0);
						} catch (thrownValue) {
							resetHooksState();
							request$jscomp$0.children.length = childrenLength;
							request$jscomp$0.chunks.length = chunkLength;
							var x$jscomp$0 = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue;
							if (request.aborted) thrownValue === SuspenseException && (task.thenableState = getThenableStateAfterSuspending()), request.currentTask = prevTask$jscomp$0, request$jscomp$0 = request, abortTask(task, request$jscomp$0), task.abortSet.delete(task), finishAbortedTask(task, request$jscomp$0, request$jscomp$0.fatalError);
							else {
								if ("object" === typeof x$jscomp$0 && null !== x$jscomp$0) {
									if ("function" === typeof x$jscomp$0.then) {
										request$jscomp$0.status = 0;
										task.thenableState = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
										var ping$jscomp$0 = task.ping;
										x$jscomp$0.then(ping$jscomp$0.resolve, ping$jscomp$0.reject);
										break a;
									}
									if ("Maximum call stack size exceeded" === x$jscomp$0.message && task.node !== startNode$jscomp$0) {
										request$jscomp$0.status = 0;
										task.thenableState = null;
										request.pingedTasks.push(task);
										break a;
									}
								}
								var errorInfo$jscomp$0 = getThrownInfo(task.componentStack);
								task.abortSet.delete(task);
								request$jscomp$0.status = 4;
								var boundary$jscomp$0 = task.blockedBoundary, row = task.row;
								null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row);
								request.allPendingTasks--;
								if (null === boundary$jscomp$0) if (isRecoverableError(x$jscomp$0)) {
									var fatalRecoverableError = cloneRecoverableErrorAsFatal(x$jscomp$0);
									logRecoverableError(request, fatalRecoverableError, errorInfo$jscomp$0);
									fatalError(request, fatalRecoverableError);
								} else logRecoverableError(request, x$jscomp$0, errorInfo$jscomp$0), fatalError(request, x$jscomp$0);
								else {
									var errorDigest$jscomp$0 = logRecoverableError(request, x$jscomp$0, errorInfo$jscomp$0);
									boundary$jscomp$0.pendingTasks--;
									if (4 !== boundary$jscomp$0.status) {
										boundary$jscomp$0.status = 4;
										boundary$jscomp$0.errorDigest = errorDigest$jscomp$0;
										untrackBoundary(request, boundary$jscomp$0);
										var boundaryRow = boundary$jscomp$0.row;
										null !== boundaryRow && (request.allPendingTasks++, 0 === --boundaryRow.pendingTasks && finishSuspenseListRow(request, boundaryRow), request.allPendingTasks--);
										boundary$jscomp$0.parentFlushed && request.clientRenderedBoundaries.push(boundary$jscomp$0);
										0 === request.pendingRootTasks && null === request.trackedPostpones && null !== boundary$jscomp$0.preamble && preparePreamble(request);
									}
									0 === request.allPendingTasks && completeAll(request);
								}
							}
						} finally {
							request.currentTask = prevTask$jscomp$0;
						}
					}
				}
				pingedTasks.splice(0, i);
				null !== request$jscomp$1.destination && flushCompletedQueues(request$jscomp$1, request$jscomp$1.destination);
			} catch (error) {
				logRecoverableError(request$jscomp$1, error, {}), fatalError(request$jscomp$1, error);
			} finally {
				currentResumableState = prevResumableState, ReactSharedInternals.H = prevDispatcher, ReactSharedInternals.A = prevAsyncDispatcher, prevDispatcher === HooksDispatcher && switchContext(prevContext), currentRequest = prevRequest;
			}
		}
	}
	function preparePreambleFromSubtree(request, segment, collectedPreambleSegments) {
		segment.preambleChildren.length && collectedPreambleSegments.push(segment.preambleChildren);
		for (var pendingPreambles = !1, i = 0; i < segment.children.length; i++) pendingPreambles = preparePreambleFromSegment(request, segment.children[i], collectedPreambleSegments) || pendingPreambles;
		return pendingPreambles;
	}
	function preparePreambleFromSegment(request, segment, collectedPreambleSegments) {
		var boundary = segment.boundary;
		if (null === boundary) return preparePreambleFromSubtree(request, segment, collectedPreambleSegments);
		var preamble = boundary.preamble;
		if (null === preamble) return !1;
		switch (boundary.status) {
			case 1:
				hoistPreambleState(request.renderState, preamble.content);
				request.byteSize += boundary.byteSize;
				segment = boundary.completedSegments[0];
				if (!segment) throw Error("A previously unvisited boundary must have exactly one root segment. This is a bug in React.");
				return preparePreambleFromSubtree(request, segment, collectedPreambleSegments);
			case 5: if (null !== request.trackedPostpones) return !0;
			case 4: if (1 === segment.status) return hoistPreambleState(request.renderState, preamble.fallback), preparePreambleFromSubtree(request, segment, collectedPreambleSegments);
			default: return !0;
		}
	}
	function preparePreamble(request) {
		if (request.completedRootSegment && null === request.completedPreambleSegments) {
			var collectedPreambleSegments = [], originalRequestByteSize = request.byteSize, hasPendingPreambles = preparePreambleFromSegment(request, request.completedRootSegment, collectedPreambleSegments), preamble = request.renderState.preamble;
			!1 === hasPendingPreambles || preamble.headChunks && preamble.bodyChunks ? request.completedPreambleSegments = collectedPreambleSegments : request.byteSize = originalRequestByteSize;
		}
	}
	function flushSubtree(request, destination, segment, hoistableState) {
		segment.parentFlushed = !0;
		switch (segment.status) {
			case 0: segment.id = request.nextSegmentId++;
			case 5: return hoistableState = segment.id, segment.lastPushedText = !1, segment.textEmbedded = !1, request = request.renderState, writeChunk(destination, placeholder1), writeChunk(destination, request.placeholderPrefix), request = hoistableState.toString(16), writeChunk(destination, request), writeChunkAndReturn(destination, placeholder2);
			case 1:
				segment.status = 2;
				var r = !0, chunks = segment.chunks, chunkIdx = 0;
				segment = segment.children;
				for (var childIdx = 0; childIdx < segment.length; childIdx++) {
					for (r = segment[childIdx]; chunkIdx < r.index; chunkIdx++) writeChunk(destination, chunks[chunkIdx]);
					r = flushSegment(request, destination, r, hoistableState);
				}
				for (; chunkIdx < chunks.length - 1; chunkIdx++) writeChunk(destination, chunks[chunkIdx]);
				chunkIdx < chunks.length && (r = writeChunkAndReturn(destination, chunks[chunkIdx]));
				return r;
			case 3: return !0;
			default: throw Error("Aborted, errored or already flushed boundaries should not be flushed again. This is a bug in React.");
		}
	}
	var flushedByteSize = 0;
	function flushSegment(request, destination, segment, hoistableState) {
		var boundary = segment.boundary;
		if (null === boundary) return flushSubtree(request, destination, segment, hoistableState);
		segment.boundary = null;
		boundary.parentFlushed = !0;
		if (4 === boundary.status) {
			var row = boundary.row;
			null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row);
			boundary = boundary.errorDigest;
			writeChunkAndReturn(destination, startClientRenderedSuspenseBoundary);
			writeChunk(destination, clientRenderedSuspenseBoundaryError1);
			null != boundary && (writeChunk(destination, clientRenderedSuspenseBoundaryError1A), writeChunk(destination, escapeTextForBrowser(boundary)), writeChunk(destination, clientRenderedSuspenseBoundaryErrorAttrInterstitial));
			writeChunkAndReturn(destination, clientRenderedSuspenseBoundaryError2);
			flushSubtree(request, destination, segment, hoistableState);
		} else if (1 !== boundary.status) 0 === boundary.status && (boundary.rootSegmentID = request.nextSegmentId++), 0 < boundary.completedSegments.length && request.partialBoundaries.push(boundary), writeStartPendingSuspenseBoundary(destination, request.renderState, boundary.rootSegmentID), hoistableState && hoistHoistables(hoistableState, boundary.fallbackState), flushSubtree(request, destination, segment, hoistableState);
		else if (!flushingPartialBoundaries && isEligibleForOutlining(request, boundary) && (flushedByteSize + boundary.byteSize > request.progressiveChunkSize || hasSuspenseyContent(boundary.contentState, flushingShell) || boundary.defer)) boundary.rootSegmentID = request.nextSegmentId++, request.completedBoundaries.push(boundary), writeStartPendingSuspenseBoundary(destination, request.renderState, boundary.rootSegmentID), flushSubtree(request, destination, segment, hoistableState);
		else {
			flushedByteSize += boundary.byteSize;
			hoistableState && hoistHoistables(hoistableState, boundary.contentState);
			segment = boundary.row;
			null !== segment && isEligibleForOutlining(request, boundary) && 0 === --segment.pendingTasks && finishSuspenseListRow(request, segment);
			writeChunkAndReturn(destination, startCompletedSuspenseBoundary);
			segment = boundary.completedSegments;
			if (1 !== segment.length) throw Error("A previously unvisited boundary must have exactly one root segment. This is a bug in React.");
			flushSegment(request, destination, segment[0], hoistableState);
		}
		return writeChunkAndReturn(destination, endSuspenseBoundary);
	}
	function flushSegmentContainer(request, destination, segment, hoistableState) {
		writeStartSegment(destination, request.renderState, segment.parentFormatContext, segment.id);
		flushSegment(request, destination, segment, hoistableState);
		return writeEndSegment(destination, segment.parentFormatContext);
	}
	function flushCompletedBoundary(request, destination, boundary) {
		flushedByteSize = boundary.byteSize;
		for (var completedSegments = boundary.completedSegments, i = 0; i < completedSegments.length; i++) flushPartiallyCompletedSegment(request, destination, boundary, completedSegments[i]);
		completedSegments.length = 0;
		completedSegments = boundary.row;
		null !== completedSegments && isEligibleForOutlining(request, boundary) && 0 === --completedSegments.pendingTasks && finishSuspenseListRow(request, completedSegments);
		writeHoistablesForBoundary(destination, boundary.contentState, request.renderState);
		completedSegments = request.resumableState;
		request = request.renderState;
		i = boundary.rootSegmentID;
		boundary = boundary.contentState;
		var requiresStyleInsertion = request.stylesToHoist, requiresViewTransitions = 0 !== (completedSegments.instructions & 128);
		request.stylesToHoist = !1;
		writeChunk(destination, request.startInlineScript);
		writeChunk(destination, endOfStartTag);
		requiresStyleInsertion ? (0 === (completedSegments.instructions & 4) && (completedSegments.instructions |= 4, writeChunk(destination, clientRenderScriptFunctionOnly)), 0 === (completedSegments.instructions & 2) && (completedSegments.instructions |= 2, writeChunk(destination, completeBoundaryScriptFunctionOnly)), requiresViewTransitions && 0 === (completedSegments.instructions & 256) && (completedSegments.instructions |= 256, writeChunk(destination, "$RV=function(B,g){function h(a,c){var e=a.getAttribute(c);e&&(c=a.style,l.push(a,c.viewTransitionName,c.viewTransitionClass),\"auto\"!==e&&(c.viewTransitionClass=e),(a=a.getAttribute(\"vt-name\"))||(a=\"_T_\"+N++ +\"_\"),a=CSS.escape(a)!==a?\"r-\"+btoa(a).replace(/=/g,\"\"):a,c.viewTransitionName=a,C=!0)}var C=!1,N=0,l=[];try{var f=document.__reactViewTransition;if(f){f.finished.finally($RV.bind(null,g));return}var m=new Map;for(f=1;f<g.length;f+=2)for(var k=g[f].querySelectorAll(\"[vt-share]\"),d=0;d<k.length;d++){var b=k[d];m.set(b.getAttribute(\"vt-name\"),b)}var u=[];for(k=0;k<g.length;k+=2){var D=g[k],x=D.parentNode;if(x){var v=x.getBoundingClientRect();if(v.left||v.top||v.width||v.height){b=D;for(f=0;b;){if(8===b.nodeType){var t=b.data;if(\"/$\"===t)if(0===f)break;else f--;else\"$\"!==t&&\"$?\"!==t&&\"$~\"!==t&&\"$!\"!==t||f++}else if(1===b.nodeType){d=b;var E=d.getAttribute(\"vt-name\"),y=m.get(E);h(d,y?\"vt-share\":\"vt-exit\");y&&(h(y,\"vt-share\"),m.set(E,null));for(var F=d.querySelectorAll(\"[vt-share]\"),\nz=0;z<F.length;z++){var G=F[z],H=G.getAttribute(\"vt-name\"),I=m.get(H);I&&(h(G,\"vt-share\"),h(I,\"vt-share\"),m.set(H,null))}var J=d.querySelectorAll(\"[vt-parent-exit]\");for(d=0;d<J.length;d++)h(J[d],\"vt-parent-exit\")}b=b.nextSibling}for(var K=g[k+1],n=K.firstElementChild;n;){null!==m.get(n.getAttribute(\"vt-name\"))&&h(n,\"vt-enter\");var L=n.querySelectorAll(\"[vt-parent-enter]\");for(b=0;b<L.length;b++)h(L[b],\"vt-parent-enter\");n=n.nextElementSibling}b=x;do for(var p=b.firstElementChild;p;){var M=p.getAttribute(\"vt-update\");\nM&&\"none\"!==M&&!l.includes(p)&&h(p,\"vt-update\");p=p.nextElementSibling}while((b=b.parentNode)&&1===b.nodeType&&\"none\"!==b.getAttribute(\"vt-update\"));u.push.apply(u,K.querySelectorAll('img[src]:not([loading=\"lazy\"])'))}}}if(C){var A=document.__reactViewTransition=document.startViewTransition({update:function(){B(g);for(var a=[document.documentElement.clientHeight,document.fonts.ready],c={},e=0;e<u.length;c={g:c.g},e++)if(c.g=u[e],!c.g.complete){var q=c.g.getBoundingClientRect();0<q.bottom&&0<q.right&&\nq.top<window.innerHeight&&q.left<window.innerWidth&&(q=new Promise(function(w){return function(r){w.g.addEventListener(\"load\",r);w.g.addEventListener(\"error\",r)}}(c)),a.push(q))}return Promise.race([Promise.all(a),new Promise(function(w){var r=performance.now();setTimeout(w,2300>r&&2E3<r?2300-r:500)})])},types:[]});A.ready.finally(function(){for(var a=l.length-3;0<=a;a-=3){var c=l[a],e=c.style;e.viewTransitionName=l[a+1];e.viewTransitionClass=l[a+1];\"\"===c.getAttribute(\"style\")&&c.removeAttribute(\"style\")}});\nA.finished.finally(function(){document.__reactViewTransition===A&&(document.__reactViewTransition=null)});$RB=[];return}}catch(a){}B(g)}.bind(null,$RV);")), 0 === (completedSegments.instructions & 8) ? (completedSegments.instructions |= 8, writeChunk(destination, completeBoundaryWithStylesScript1FullPartial)) : writeChunk(destination, completeBoundaryWithStylesScript1Partial)) : (0 === (completedSegments.instructions & 2) && (completedSegments.instructions |= 2, writeChunk(destination, completeBoundaryScriptFunctionOnly)), requiresViewTransitions && 0 === (completedSegments.instructions & 256) && (completedSegments.instructions |= 256, writeChunk(destination, "$RV=function(B,g){function h(a,c){var e=a.getAttribute(c);e&&(c=a.style,l.push(a,c.viewTransitionName,c.viewTransitionClass),\"auto\"!==e&&(c.viewTransitionClass=e),(a=a.getAttribute(\"vt-name\"))||(a=\"_T_\"+N++ +\"_\"),a=CSS.escape(a)!==a?\"r-\"+btoa(a).replace(/=/g,\"\"):a,c.viewTransitionName=a,C=!0)}var C=!1,N=0,l=[];try{var f=document.__reactViewTransition;if(f){f.finished.finally($RV.bind(null,g));return}var m=new Map;for(f=1;f<g.length;f+=2)for(var k=g[f].querySelectorAll(\"[vt-share]\"),d=0;d<k.length;d++){var b=k[d];m.set(b.getAttribute(\"vt-name\"),b)}var u=[];for(k=0;k<g.length;k+=2){var D=g[k],x=D.parentNode;if(x){var v=x.getBoundingClientRect();if(v.left||v.top||v.width||v.height){b=D;for(f=0;b;){if(8===b.nodeType){var t=b.data;if(\"/$\"===t)if(0===f)break;else f--;else\"$\"!==t&&\"$?\"!==t&&\"$~\"!==t&&\"$!\"!==t||f++}else if(1===b.nodeType){d=b;var E=d.getAttribute(\"vt-name\"),y=m.get(E);h(d,y?\"vt-share\":\"vt-exit\");y&&(h(y,\"vt-share\"),m.set(E,null));for(var F=d.querySelectorAll(\"[vt-share]\"),\nz=0;z<F.length;z++){var G=F[z],H=G.getAttribute(\"vt-name\"),I=m.get(H);I&&(h(G,\"vt-share\"),h(I,\"vt-share\"),m.set(H,null))}var J=d.querySelectorAll(\"[vt-parent-exit]\");for(d=0;d<J.length;d++)h(J[d],\"vt-parent-exit\")}b=b.nextSibling}for(var K=g[k+1],n=K.firstElementChild;n;){null!==m.get(n.getAttribute(\"vt-name\"))&&h(n,\"vt-enter\");var L=n.querySelectorAll(\"[vt-parent-enter]\");for(b=0;b<L.length;b++)h(L[b],\"vt-parent-enter\");n=n.nextElementSibling}b=x;do for(var p=b.firstElementChild;p;){var M=p.getAttribute(\"vt-update\");\nM&&\"none\"!==M&&!l.includes(p)&&h(p,\"vt-update\");p=p.nextElementSibling}while((b=b.parentNode)&&1===b.nodeType&&\"none\"!==b.getAttribute(\"vt-update\"));u.push.apply(u,K.querySelectorAll('img[src]:not([loading=\"lazy\"])'))}}}if(C){var A=document.__reactViewTransition=document.startViewTransition({update:function(){B(g);for(var a=[document.documentElement.clientHeight,document.fonts.ready],c={},e=0;e<u.length;c={g:c.g},e++)if(c.g=u[e],!c.g.complete){var q=c.g.getBoundingClientRect();0<q.bottom&&0<q.right&&\nq.top<window.innerHeight&&q.left<window.innerWidth&&(q=new Promise(function(w){return function(r){w.g.addEventListener(\"load\",r);w.g.addEventListener(\"error\",r)}}(c)),a.push(q))}return Promise.race([Promise.all(a),new Promise(function(w){var r=performance.now();setTimeout(w,2300>r&&2E3<r?2300-r:500)})])},types:[]});A.ready.finally(function(){for(var a=l.length-3;0<=a;a-=3){var c=l[a],e=c.style;e.viewTransitionName=l[a+1];e.viewTransitionClass=l[a+1];\"\"===c.getAttribute(\"style\")&&c.removeAttribute(\"style\")}});\nA.finished.finally(function(){document.__reactViewTransition===A&&(document.__reactViewTransition=null)});$RB=[];return}}catch(a){}B(g)}.bind(null,$RV);")), writeChunk(destination, completeBoundaryScript1Partial));
		completedSegments = i.toString(16);
		writeChunk(destination, request.boundaryPrefix);
		writeChunk(destination, completedSegments);
		writeChunk(destination, completeBoundaryScript2);
		writeChunk(destination, request.segmentPrefix);
		writeChunk(destination, completedSegments);
		requiresStyleInsertion ? (writeChunk(destination, completeBoundaryScript3a), writeStyleResourceDependenciesInJS(destination, boundary)) : writeChunk(destination, completeBoundaryScript3b);
		boundary = writeChunkAndReturn(destination, completeBoundaryScriptEnd);
		return writeBootstrap(destination, request) && boundary;
	}
	function flushPartiallyCompletedSegment(request, destination, boundary, segment) {
		if (2 === segment.status) return !0;
		var hoistableState = boundary.contentState, segmentID = segment.id;
		if (-1 === segmentID) {
			if (-1 === (segment.id = boundary.rootSegmentID)) throw Error("A root segment ID must have been assigned by now. This is a bug in React.");
			return flushSegmentContainer(request, destination, segment, hoistableState);
		}
		if (segmentID === boundary.rootSegmentID) return flushSegmentContainer(request, destination, segment, hoistableState);
		flushSegmentContainer(request, destination, segment, hoistableState);
		boundary = request.resumableState;
		request = request.renderState;
		writeChunk(destination, request.startInlineScript);
		writeChunk(destination, endOfStartTag);
		0 === (boundary.instructions & 1) ? (boundary.instructions |= 1, writeChunk(destination, completeSegmentScript1Full)) : writeChunk(destination, completeSegmentScript1Partial);
		writeChunk(destination, request.segmentPrefix);
		segmentID = segmentID.toString(16);
		writeChunk(destination, segmentID);
		writeChunk(destination, completeSegmentScript2);
		writeChunk(destination, request.placeholderPrefix);
		writeChunk(destination, segmentID);
		destination = writeChunkAndReturn(destination, completeSegmentScriptEnd);
		return destination;
	}
	var flushingPartialBoundaries = !1, flushingShell = !1;
	function flushCompletedQueues(request, destination) {
		currentView = /* @__PURE__ */ new Uint8Array(4096);
		writtenBytes = 0;
		destinationHasCapacity$1 = !0;
		try {
			if (!(0 < request.pendingRootTasks)) {
				var i, completedRootSegment = request.completedRootSegment;
				if (null !== completedRootSegment) {
					if (5 === completedRootSegment.status) return;
					var completedPreambleSegments = request.completedPreambleSegments;
					if (null === completedPreambleSegments) return;
					flushedByteSize = request.byteSize;
					var resumableState = request.resumableState, renderState = request.renderState, preamble = renderState.preamble, htmlChunks = preamble.htmlChunks, headChunks = preamble.headChunks, i$jscomp$0;
					if (htmlChunks) {
						for (i$jscomp$0 = 0; i$jscomp$0 < htmlChunks.length; i$jscomp$0++) writeChunk(destination, htmlChunks[i$jscomp$0]);
						if (headChunks) for (i$jscomp$0 = 0; i$jscomp$0 < headChunks.length; i$jscomp$0++) writeChunk(destination, headChunks[i$jscomp$0]);
						else writeChunk(destination, startChunkForTag("head")), writeChunk(destination, endOfStartTag);
					} else if (headChunks) for (i$jscomp$0 = 0; i$jscomp$0 < headChunks.length; i$jscomp$0++) writeChunk(destination, headChunks[i$jscomp$0]);
					var charsetChunks = renderState.charsetChunks;
					for (i$jscomp$0 = 0; i$jscomp$0 < charsetChunks.length; i$jscomp$0++) writeChunk(destination, charsetChunks[i$jscomp$0]);
					charsetChunks.length = 0;
					renderState.preconnects.forEach(flushResource, destination);
					renderState.preconnects.clear();
					var viewportChunks = renderState.viewportChunks;
					for (i$jscomp$0 = 0; i$jscomp$0 < viewportChunks.length; i$jscomp$0++) writeChunk(destination, viewportChunks[i$jscomp$0]);
					viewportChunks.length = 0;
					renderState.fontPreloads.forEach(flushResource, destination);
					renderState.fontPreloads.clear();
					renderState.highImagePreloads.forEach(flushResource, destination);
					renderState.highImagePreloads.clear();
					currentlyFlushingRenderState = renderState;
					renderState.styles.forEach(flushStylesInPreamble, destination);
					currentlyFlushingRenderState = null;
					var importMapChunks = renderState.importMapChunks;
					for (i$jscomp$0 = 0; i$jscomp$0 < importMapChunks.length; i$jscomp$0++) writeChunk(destination, importMapChunks[i$jscomp$0]);
					importMapChunks.length = 0;
					renderState.bootstrapScripts.forEach(flushResource, destination);
					renderState.scripts.forEach(flushResource, destination);
					renderState.scripts.clear();
					renderState.bulkPreloads.forEach(flushResource, destination);
					renderState.bulkPreloads.clear();
					htmlChunks || headChunks || (resumableState.instructions |= 32);
					var hoistableChunks = renderState.hoistableChunks;
					for (i$jscomp$0 = 0; i$jscomp$0 < hoistableChunks.length; i$jscomp$0++) writeChunk(destination, hoistableChunks[i$jscomp$0]);
					for (resumableState = hoistableChunks.length = 0; resumableState < completedPreambleSegments.length; resumableState++) {
						var segments = completedPreambleSegments[resumableState];
						for (renderState = 0; renderState < segments.length; renderState++) flushSegment(request, destination, segments[renderState], null);
					}
					var preamble$jscomp$0 = request.renderState.preamble, headChunks$jscomp$0 = preamble$jscomp$0.headChunks;
					(preamble$jscomp$0.htmlChunks || headChunks$jscomp$0) && writeChunk(destination, endChunkForTag("head"));
					var bodyChunks = preamble$jscomp$0.bodyChunks;
					if (bodyChunks) for (completedPreambleSegments = 0; completedPreambleSegments < bodyChunks.length; completedPreambleSegments++) writeChunk(destination, bodyChunks[completedPreambleSegments]);
					flushingShell = !0;
					flushSegment(request, destination, completedRootSegment, null);
					flushingShell = !1;
					request.completedRootSegment = null;
					var renderState$jscomp$0 = request.renderState;
					if (0 !== request.allPendingTasks || 0 !== request.clientRenderedBoundaries.length || 0 !== request.completedBoundaries.length || null !== request.trackedPostpones && (0 !== request.trackedPostpones.rootNodes.length || null !== request.trackedPostpones.rootSlots)) {
						var resumableState$jscomp$0 = request.resumableState;
						if (0 === (resumableState$jscomp$0.instructions & 64)) {
							resumableState$jscomp$0.instructions |= 64;
							writeChunk(destination, renderState$jscomp$0.startInlineScript);
							if (0 === (resumableState$jscomp$0.instructions & 32)) {
								resumableState$jscomp$0.instructions |= 32;
								var shellId = "_" + resumableState$jscomp$0.idPrefix + "R_";
								writeChunk(destination, completedShellIdAttributeStart);
								writeChunk(destination, escapeTextForBrowser(shellId));
								writeChunk(destination, attributeEnd);
							}
							writeChunk(destination, endOfStartTag);
							writeChunk(destination, shellTimeRuntimeScript);
							writeChunkAndReturn(destination, endInlineScript);
						}
					}
					writeBootstrap(destination, renderState$jscomp$0);
				}
				var renderState$jscomp$1 = request.renderState;
				completedRootSegment = 0;
				var viewportChunks$jscomp$0 = renderState$jscomp$1.viewportChunks;
				for (completedRootSegment = 0; completedRootSegment < viewportChunks$jscomp$0.length; completedRootSegment++) writeChunk(destination, viewportChunks$jscomp$0[completedRootSegment]);
				viewportChunks$jscomp$0.length = 0;
				renderState$jscomp$1.preconnects.forEach(flushResource, destination);
				renderState$jscomp$1.preconnects.clear();
				renderState$jscomp$1.fontPreloads.forEach(flushResource, destination);
				renderState$jscomp$1.fontPreloads.clear();
				renderState$jscomp$1.highImagePreloads.forEach(flushResource, destination);
				renderState$jscomp$1.highImagePreloads.clear();
				renderState$jscomp$1.styles.forEach(preloadLateStyles, destination);
				renderState$jscomp$1.scripts.forEach(flushResource, destination);
				renderState$jscomp$1.scripts.clear();
				renderState$jscomp$1.bulkPreloads.forEach(flushResource, destination);
				renderState$jscomp$1.bulkPreloads.clear();
				var hoistableChunks$jscomp$0 = renderState$jscomp$1.hoistableChunks;
				for (completedRootSegment = 0; completedRootSegment < hoistableChunks$jscomp$0.length; completedRootSegment++) writeChunk(destination, hoistableChunks$jscomp$0[completedRootSegment]);
				hoistableChunks$jscomp$0.length = 0;
				var clientRenderedBoundaries = request.clientRenderedBoundaries;
				for (i = 0; i < clientRenderedBoundaries.length; i++) {
					var boundary = clientRenderedBoundaries[i];
					renderState$jscomp$1 = destination;
					var resumableState$jscomp$1 = request.resumableState, renderState$jscomp$2 = request.renderState, id = boundary.rootSegmentID, errorDigest = boundary.errorDigest;
					writeChunk(renderState$jscomp$1, renderState$jscomp$2.startInlineScript);
					writeChunk(renderState$jscomp$1, endOfStartTag);
					0 === (resumableState$jscomp$1.instructions & 4) ? (resumableState$jscomp$1.instructions |= 4, writeChunk(renderState$jscomp$1, clientRenderScript1Full)) : writeChunk(renderState$jscomp$1, clientRenderScript1Partial);
					writeChunk(renderState$jscomp$1, renderState$jscomp$2.boundaryPrefix);
					writeChunk(renderState$jscomp$1, id.toString(16));
					writeChunk(renderState$jscomp$1, clientRenderScript1A);
					null != errorDigest && (writeChunk(renderState$jscomp$1, clientRenderErrorScriptArgInterstitial), null == errorDigest ? writeChunk(renderState$jscomp$1, clientRenderErrorScriptNull) : writeChunk(renderState$jscomp$1, escapeJSStringsForInstructionScripts(errorDigest)));
					var JSCompiler_inline_result = writeChunkAndReturn(renderState$jscomp$1, clientRenderScriptEnd);
					if (!JSCompiler_inline_result) {
						request.destination = null;
						i++;
						clientRenderedBoundaries.splice(0, i);
						return;
					}
				}
				clientRenderedBoundaries.splice(0, i);
				var completedBoundaries = request.completedBoundaries;
				for (i = 0; i < completedBoundaries.length; i++) if (!flushCompletedBoundary(request, destination, completedBoundaries[i])) {
					request.destination = null;
					i++;
					completedBoundaries.splice(0, i);
					return;
				}
				completedBoundaries.splice(0, i);
				completeWriting(destination);
				currentView = /* @__PURE__ */ new Uint8Array(4096);
				writtenBytes = 0;
				flushingPartialBoundaries = destinationHasCapacity$1 = !0;
				var partialBoundaries = request.partialBoundaries;
				for (i = 0; i < partialBoundaries.length; i++) {
					var boundary$71 = partialBoundaries[i];
					a: {
						clientRenderedBoundaries = request;
						boundary = destination;
						flushedByteSize = boundary$71.byteSize;
						var completedSegments = boundary$71.completedSegments;
						for (JSCompiler_inline_result = 0; JSCompiler_inline_result < completedSegments.length; JSCompiler_inline_result++) if (!flushPartiallyCompletedSegment(clientRenderedBoundaries, boundary, boundary$71, completedSegments[JSCompiler_inline_result])) {
							JSCompiler_inline_result++;
							completedSegments.splice(0, JSCompiler_inline_result);
							var JSCompiler_inline_result$jscomp$0 = !1;
							break a;
						}
						completedSegments.splice(0, JSCompiler_inline_result);
						var row = boundary$71.row;
						null !== row && row.together && 1 === boundary$71.pendingTasks && (1 === row.pendingTasks ? unblockSuspenseListRow(clientRenderedBoundaries, row, row.hoistables) : row.pendingTasks--);
						JSCompiler_inline_result$jscomp$0 = writeHoistablesForBoundary(boundary, boundary$71.contentState, clientRenderedBoundaries.renderState);
					}
					if (!JSCompiler_inline_result$jscomp$0) {
						request.destination = null;
						i++;
						partialBoundaries.splice(0, i);
						return;
					}
				}
				partialBoundaries.splice(0, i);
				flushingPartialBoundaries = !1;
				var largeBoundaries = request.completedBoundaries;
				for (i = 0; i < largeBoundaries.length; i++) if (!flushCompletedBoundary(request, destination, largeBoundaries[i])) {
					request.destination = null;
					i++;
					largeBoundaries.splice(0, i);
					return;
				}
				largeBoundaries.splice(0, i);
			}
		} finally {
			flushingPartialBoundaries = !1, i = request.postponedState, null !== i && (i.nextSegmentId = request.nextSegmentId), 0 === request.allPendingTasks && 0 === request.clientRenderedBoundaries.length && 0 === request.completedBoundaries.length ? (request.flushScheduled = !1, i = request.resumableState, i.hasBody && writeChunk(destination, endChunkForTag("body")), i.hasHtml && writeChunk(destination, endChunkForTag("html")), completeWriting(destination), flushBuffered(destination), endRenderLifetime(request), request.status = 13, destination.end(), request.destination = null) : (completeWriting(destination), flushBuffered(destination));
		}
	}
	function startWork(request) {
		request.flushScheduled = null !== request.destination;
		scheduleMicrotask(function() {
			return requestStorage.run(request, performWork, request);
		});
		setImmediate(function() {
			10 === request.status && (request.status = 11);
			null === request.trackedPostpones && requestStorage.run(request, enqueueEarlyPreloadsAfterInitialWork, request);
		});
	}
	function enqueueEarlyPreloadsAfterInitialWork(request) {
		safelyEmitEarlyPreloads(request, 0 === request.pendingRootTasks);
	}
	function enqueueFlush(request) {
		!1 === request.flushScheduled && 0 === request.pingedTasks.length && null !== request.destination && (request.flushScheduled = !0, setImmediate(function() {
			var destination = request.destination;
			destination ? flushCompletedQueues(request, destination) : request.flushScheduled = !1;
		}));
	}
	function startFlowing(request, destination) {
		if (12 === request.status) request.status = 13, request = request.fatalError, isRecoverableError(request) && (request = cloneRecoverableErrorAsFatal(request)), destination.destroy(request);
		else if (13 !== request.status && null === request.destination) {
			request.destination = destination;
			try {
				flushCompletedQueues(request, destination);
			} catch (error$73) {
				logRecoverableError(request, error$73, {}), fatalError(request, error$73);
			}
		}
	}
	function finishAbort(request, abortableTasks) {
		try {
			if (0 < abortableTasks.size) {
				var error = request.fatalError;
				abortableTasks.forEach(function(task) {
					return finishAbortedTask(task, request, error);
				});
				abortableTasks.clear();
			}
			null !== request.destination && flushCompletedQueues(request, request.destination);
		} catch (error$74) {
			logRecoverableError(request, error$74, {}), fatalError(request, error$74);
		}
	}
	function endRenderLifetime(request) {
		request = request.renderLifetimeController;
		null !== request && request.abort("The render ended.");
	}
	function attachAbortSignal(request, signal) {
		if (signal.aborted) abort(request, signal.reason);
		else {
			var renderLifetimeController = new AbortController();
			request.renderLifetimeController = renderLifetimeController;
			signal.addEventListener("abort", function() {
				abort(request, signal.reason);
			}, { signal: renderLifetimeController.signal });
		}
	}
	function abort(request, reason) {
		if (!(request.aborted || 11 !== request.status && 10 !== request.status)) {
			endRenderLifetime(request);
			var isRecoverableReason = "object" === typeof reason && null !== reason && reason.$$typeof === REACT_RECOVERABLE_TYPE;
			request.aborted = !0;
			reason = isRecoverableReason ? createRecoverableError(reason) : void 0 === reason ? Error("The render was aborted by the server without a reason.") : "object" === typeof reason && null !== reason && "function" === typeof reason.then ? Error("The render was aborted by the server with a promise.") : reason;
			request.fatalError = reason;
			var abortableTasks = request.abortableTasks;
			abortableTasks.forEach(function(task) {
				return abortTask(task, request);
			});
			setImmediate(function() {
				return finishAbort(request, abortableTasks);
			});
		}
	}
	function addToReplayParent(node, parentKeyPath, trackedPostpones) {
		if (null === parentKeyPath) trackedPostpones.rootNodes.push(node);
		else {
			var workingMap = trackedPostpones.workingMap, parentNode = workingMap.get(parentKeyPath);
			void 0 === parentNode && (parentNode = [
				parentKeyPath[1],
				parentKeyPath[2],
				[],
				null
			], workingMap.set(parentKeyPath, parentNode), addToReplayParent(parentNode, parentKeyPath[0], trackedPostpones));
			parentNode[2].push(node);
		}
	}
	function getPostponedState(request) {
		var trackedPostpones = request.trackedPostpones;
		if (null === trackedPostpones || 0 === trackedPostpones.rootNodes.length && null === trackedPostpones.rootSlots) return request.trackedPostpones = null;
		var hasFlushableShell = null === request.completedRootSegment || 5 !== request.completedRootSegment.status && null !== request.completedPreambleSegments;
		if (hasFlushableShell) {
			var nextSegmentId = request.nextSegmentId;
			var replaySlots = trackedPostpones.rootSlots;
			var resumableState = request.resumableState;
			resumableState.bootstrapScriptContent = void 0;
			resumableState.bootstrapScripts = void 0;
			resumableState.bootstrapModules = void 0;
		} else {
			nextSegmentId = 0;
			replaySlots = -1;
			resumableState = request.resumableState;
			var renderState = request.renderState;
			resumableState.nextFormID = 0;
			resumableState.hasBody = !1;
			resumableState.hasHtml = !1;
			resumableState.unknownResources = { font: renderState.resets.font };
			resumableState.dnsResources = renderState.resets.dns;
			resumableState.connectResources = renderState.resets.connect;
			resumableState.imageResources = renderState.resets.image;
			resumableState.styleResources = renderState.resets.style;
			resumableState.scriptResources = {};
			resumableState.moduleUnknownResources = {};
			resumableState.moduleScriptResources = {};
			resumableState.instructions = 0;
		}
		trackedPostpones = {
			nextSegmentId,
			rootFormatContext: request.rootFormatContext,
			progressiveChunkSize: request.progressiveChunkSize,
			resumableState: request.resumableState,
			replayNodes: trackedPostpones.rootNodes,
			replaySlots
		};
		hasFlushableShell && (request.postponedState = trackedPostpones);
		return trackedPostpones;
	}
	function ensureCorrectIsomorphicReactVersion() {
		var isomorphicReactPackageVersion = React.version;
		if ("19.3.1" !== isomorphicReactPackageVersion) throw Error("Incompatible React versions: The \"react\" and \"react-dom\" packages must have the exact same version. Instead got:\n  - react:      " + (isomorphicReactPackageVersion + "\n  - react-dom:  19.3.1\nLearn more: https://react.dev/warnings/version-mismatch"));
	}
	ensureCorrectIsomorphicReactVersion();
	function createDrainHandler(destination, request) {
		return function() {
			return startFlowing(request, destination);
		};
	}
	function createCancelHandler(request, reason) {
		return function() {
			request.destination = null;
			abort(request, Error(reason));
		};
	}
	function createRequestImpl(children, options) {
		var resumableState = createResumableState(options ? options.identifierPrefix : void 0, options ? options.unstable_externalRuntimeSrc : void 0, options ? options.bootstrapScriptContent : void 0, options ? options.bootstrapScripts : void 0, options ? options.bootstrapModules : void 0);
		return createRequest(children, resumableState, createRenderState(resumableState, options ? options.nonce : void 0, options ? options.unstable_externalRuntimeSrc : void 0, options ? options.importMap : void 0, options ? options.onHeaders : void 0, options ? options.maxHeadersLength : void 0), createRootFormatContext(options ? options.namespaceURI : void 0), options ? options.progressiveChunkSize : void 0, options ? options.onError : void 0, options ? options.onBrowserBailout : void 0, options ? options.onAllReady : void 0, options ? options.onShellReady : void 0, options ? options.onShellError : void 0, void 0, options ? options.formState : void 0);
	}
	function createFakeWritableFromReadableStreamController$1(controller) {
		return {
			write: function(chunk) {
				"string" === typeof chunk && (chunk = textEncoder.encode(chunk));
				controller.enqueue(chunk);
				return !0;
			},
			end: function() {
				controller.close();
			},
			destroy: function(error) {
				"function" === typeof controller.error ? controller.error(error) : controller.close();
			}
		};
	}
	function resumeRequestImpl(children, postponedState, options) {
		return resumeRequest(children, postponedState, createRenderState(postponedState.resumableState, options ? options.nonce : void 0, void 0, void 0, void 0, void 0), options ? options.onError : void 0, options ? options.onBrowserBailout : void 0, options ? options.onAllReady : void 0, options ? options.onShellReady : void 0, options ? options.onShellError : void 0, void 0);
	}
	ensureCorrectIsomorphicReactVersion();
	function createFakeWritableFromReadableStreamController(controller) {
		return {
			write: function(chunk) {
				"string" === typeof chunk && (chunk = textEncoder.encode(chunk));
				controller.enqueue(chunk);
				return !0;
			},
			end: function() {
				controller.close();
			},
			destroy: function(error) {
				"function" === typeof controller.error ? controller.error(error) : controller.close();
			}
		};
	}
	function createFakeWritableFromReadable(readable) {
		return {
			write: function(chunk) {
				return readable.push(chunk);
			},
			end: function() {
				readable.push(null);
			},
			destroy: function(error) {
				readable.destroy(error);
			}
		};
	}
	exports.prerender = function(children, options) {
		return new Promise(function(resolve, reject) {
			var onHeaders = options ? options.onHeaders : void 0, onHeadersImpl;
			onHeaders && (onHeadersImpl = function(headersDescriptor) {
				onHeaders(new Headers(headersDescriptor));
			});
			var resources = createResumableState(options ? options.identifierPrefix : void 0, options ? options.unstable_externalRuntimeSrc : void 0, options ? options.bootstrapScriptContent : void 0, options ? options.bootstrapScripts : void 0, options ? options.bootstrapModules : void 0), request = createPrerenderRequest(children, resources, createRenderState(resources, void 0, options ? options.unstable_externalRuntimeSrc : void 0, options ? options.importMap : void 0, onHeadersImpl, options ? options.maxHeadersLength : void 0), createRootFormatContext(options ? options.namespaceURI : void 0), options ? options.progressiveChunkSize : void 0, options ? options.onError : void 0, options ? options.onBrowserBailout : void 0, function() {
				var writable, stream = new ReadableStream({
					type: "bytes",
					start: function(controller) {
						writable = createFakeWritableFromReadableStreamController(controller);
					},
					pull: function() {
						startFlowing(request, writable);
					},
					cancel: function(reason) {
						request.destination = null;
						abort(request, reason);
					}
				}, { highWaterMark: 0 });
				stream = {
					postponed: getPostponedState(request),
					prelude: stream
				};
				resolve(stream);
			}, void 0, void 0, reject);
			options && options.signal && attachAbortSignal(request, options.signal);
			startWork(request);
		});
	};
	exports.prerenderToNodeStream = function(children, options) {
		return new Promise(function(resolve, reject) {
			var resumableState = createResumableState(options ? options.identifierPrefix : void 0, options ? options.unstable_externalRuntimeSrc : void 0, options ? options.bootstrapScriptContent : void 0, options ? options.bootstrapScripts : void 0, options ? options.bootstrapModules : void 0), request = createPrerenderRequest(children, resumableState, createRenderState(resumableState, void 0, options ? options.unstable_externalRuntimeSrc : void 0, options ? options.importMap : void 0, options ? options.onHeaders : void 0, options ? options.maxHeadersLength : void 0), createRootFormatContext(options ? options.namespaceURI : void 0), options ? options.progressiveChunkSize : void 0, options ? options.onError : void 0, options ? options.onBrowserBailout : void 0, function() {
				var readable = new stream.Readable({ read: function() {
					startFlowing(request, writable);
				} }), writable = createFakeWritableFromReadable(readable);
				readable = {
					postponed: getPostponedState(request),
					prelude: readable
				};
				resolve(readable);
			}, void 0, void 0, reject);
			options && options.signal && attachAbortSignal(request, options.signal);
			startWork(request);
		});
	};
	exports.renderToPipeableStream = function(children, options) {
		var request = createRequestImpl(children, options), hasStartedFlowing = !1;
		startWork(request);
		return {
			pipe: function(destination) {
				if (hasStartedFlowing) throw Error("React currently only supports piping to one writable stream.");
				hasStartedFlowing = !0;
				safelyEmitEarlyPreloads(request, null === request.trackedPostpones ? 0 === request.pendingRootTasks : null === request.completedRootSegment ? 0 === request.pendingRootTasks : 5 !== request.completedRootSegment.status);
				startFlowing(request, destination);
				destination.on("drain", createDrainHandler(destination, request));
				destination.on("error", createCancelHandler(request, "The destination stream errored while writing data."));
				destination.on("close", createCancelHandler(request, "The destination stream closed early."));
				return destination;
			},
			abort: function(reason) {
				abort(request, reason);
			}
		};
	};
	exports.renderToReadableStream = function(children, options) {
		return new Promise(function(resolve, reject) {
			var onFatalError, onAllReady, allReady = new Promise(function(res, rej) {
				onAllReady = res;
				onFatalError = rej;
			}), onHeaders = options ? options.onHeaders : void 0, onHeadersImpl;
			onHeaders && (onHeadersImpl = function(headersDescriptor) {
				onHeaders(new Headers(headersDescriptor));
			});
			var resumableState = createResumableState(options ? options.identifierPrefix : void 0, options ? options.unstable_externalRuntimeSrc : void 0, options ? options.bootstrapScriptContent : void 0, options ? options.bootstrapScripts : void 0, options ? options.bootstrapModules : void 0), request = createRequest(children, resumableState, createRenderState(resumableState, options ? options.nonce : void 0, options ? options.unstable_externalRuntimeSrc : void 0, options ? options.importMap : void 0, onHeadersImpl, options ? options.maxHeadersLength : void 0), createRootFormatContext(options ? options.namespaceURI : void 0), options ? options.progressiveChunkSize : void 0, options ? options.onError : void 0, options ? options.onBrowserBailout : void 0, onAllReady, function() {
				var writable, stream = new ReadableStream({
					type: "bytes",
					start: function(controller) {
						writable = createFakeWritableFromReadableStreamController$1(controller);
					},
					pull: function() {
						startFlowing(request, writable);
					},
					cancel: function(reason) {
						request.destination = null;
						abort(request, reason);
					}
				}, { highWaterMark: 0 });
				stream.allReady = allReady;
				resolve(stream);
			}, function(error) {
				allReady.catch(function() {});
				reject(error);
			}, onFatalError, options ? options.formState : void 0);
			options && options.signal && attachAbortSignal(request, options.signal);
			startWork(request);
		});
	};
	exports.resume = function(children, postponedState, options) {
		return new Promise(function(resolve, reject) {
			var onFatalError, onAllReady, allReady = new Promise(function(res, rej) {
				onAllReady = res;
				onFatalError = rej;
			}), request = resumeRequest(children, postponedState, createRenderState(postponedState.resumableState, options ? options.nonce : void 0, void 0, void 0, void 0, void 0), options ? options.onError : void 0, options ? options.onBrowserBailout : void 0, onAllReady, function() {
				var writable, stream = new ReadableStream({
					type: "bytes",
					start: function(controller) {
						writable = createFakeWritableFromReadableStreamController$1(controller);
					},
					pull: function() {
						startFlowing(request, writable);
					},
					cancel: function(reason) {
						request.destination = null;
						abort(request, reason);
					}
				}, { highWaterMark: 0 });
				stream.allReady = allReady;
				resolve(stream);
			}, function(error) {
				allReady.catch(function() {});
				reject(error);
			}, onFatalError);
			options && options.signal && attachAbortSignal(request, options.signal);
			startWork(request);
		});
	};
	exports.resumeAndPrerender = function(children, postponedState, options) {
		return new Promise(function(resolve, reject) {
			var request = resumeAndPrerenderRequest(children, postponedState, createRenderState(postponedState.resumableState, void 0, void 0, void 0, void 0, void 0), options ? options.onError : void 0, options ? options.onBrowserBailout : void 0, function() {
				var writable, stream = new ReadableStream({
					type: "bytes",
					start: function(controller) {
						writable = createFakeWritableFromReadableStreamController(controller);
					},
					pull: function() {
						startFlowing(request, writable);
					},
					cancel: function(reason) {
						request.destination = null;
						abort(request, reason);
					}
				}, { highWaterMark: 0 });
				stream = {
					postponed: getPostponedState(request),
					prelude: stream
				};
				resolve(stream);
			}, void 0, void 0, reject);
			options && options.signal && attachAbortSignal(request, options.signal);
			startWork(request);
		});
	};
	exports.resumeAndPrerenderToNodeStream = function(children, postponedState, options) {
		return new Promise(function(resolve, reject) {
			var request = resumeAndPrerenderRequest(children, postponedState, createRenderState(postponedState.resumableState, void 0, void 0, void 0, void 0, void 0), options ? options.onError : void 0, options ? options.onBrowserBailout : void 0, function() {
				var readable = new stream.Readable({ read: function() {
					startFlowing(request, writable);
				} }), writable = createFakeWritableFromReadable(readable);
				readable = {
					postponed: getPostponedState(request),
					prelude: readable
				};
				resolve(readable);
			}, void 0, void 0, reject);
			options && options.signal && attachAbortSignal(request, options.signal);
			startWork(request);
		});
	};
	exports.resumeToPipeableStream = function(children, postponedState, options) {
		var request = resumeRequestImpl(children, postponedState, options), hasStartedFlowing = !1;
		startWork(request);
		return {
			pipe: function(destination) {
				if (hasStartedFlowing) throw Error("React currently only supports piping to one writable stream.");
				hasStartedFlowing = !0;
				startFlowing(request, destination);
				destination.on("drain", createDrainHandler(destination, request));
				destination.on("error", createCancelHandler(request, "The destination stream errored while writing data."));
				destination.on("close", createCancelHandler(request, "The destination stream closed early."));
				return destination;
			},
			abort: function(reason) {
				abort(request, reason);
			}
		};
	};
	exports.version = "19.3.1";
}));
// node_modules/react-dom/server.node.js
var require_server_node = /* @__PURE__ */ __commonJSMin(((exports) => {
	var l = require_react_dom_server_legacy_node_production(), s = require_react_dom_server_node_production();
	exports.version = l.version;
	exports.renderToString = l.renderToString;
	exports.renderToStaticMarkup = l.renderToStaticMarkup;
	exports.renderToPipeableStream = s.renderToPipeableStream;
	exports.renderToReadableStream = s.renderToReadableStream;
	exports.resumeToPipeableStream = s.resumeToPipeableStream;
	exports.resume = s.resume;
}));
// node_modules/react/cjs/react-jsx-runtime.production.js
/**
* @license React
* react-jsx-runtime.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_jsx_runtime_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	function jsxProd(type, config, maybeKey) {
		var key = null;
		void 0 !== maybeKey && (key = "" + maybeKey);
		void 0 !== config.key && (key = "" + config.key);
		if ("key" in config) {
			maybeKey = {};
			for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
		} else maybeKey = config;
		config = maybeKey.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== config ? config : null,
			props: maybeKey
		};
	}
	exports.Fragment = Symbol.for("react.fragment");
	exports.jsx = jsxProd;
	exports.jsxs = jsxProd;
}));
// node_modules/react/jsx-runtime.js
var require_jsx_runtime = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_jsx_runtime_production();
}));
// node_modules/framer-motion/dist/es/context/LayoutGroupContext.mjs
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var LayoutGroupContext = /* @__PURE__ */ import_react.createContext({});
// node_modules/framer-motion/dist/es/utils/use-constant.mjs
/**
* Creates a constant value over the lifecycle of a component.
*
* Even if `useMemo` is provided an empty array as its final argument, it doesn't offer
* a guarantee that it won't re-run for performance reasons later on. By using `useConstant`
* you can ensure that initialisers don't execute twice or more.
*/
function useConstant(init) {
	const ref = import_react.useRef(null);
	if (ref.current === null) ref.current = init();
	return ref.current;
}
// node_modules/framer-motion/dist/es/utils/use-isomorphic-effect.mjs
var useIsomorphicLayoutEffect = typeof window !== "undefined" ? import_react.useLayoutEffect : import_react.useEffect;
// node_modules/framer-motion/dist/es/context/PresenceContext.mjs
/**
* @public
*/
var PresenceContext = /* @__PURE__ */ import_react.createContext(null);
// node_modules/motion-utils/dist/es/array.mjs
function addUniqueItem(arr, item) {
	if (arr.indexOf(item) === -1) arr.push(item);
}
function removeItem(arr, item) {
	const index = arr.indexOf(item);
	if (index > -1) arr.splice(index, 1);
}
// node_modules/motion-utils/dist/es/clamp.mjs
var clamp = (min, max, v) => {
	if (v > max) return max;
	if (v < min) return min;
	return v;
};
// node_modules/motion-utils/dist/es/global-config.mjs
var MotionGlobalConfig = {};
// node_modules/motion-utils/dist/es/is-numerical-string.mjs
/**
* Check if value is a numerical string, ie a string that is purely a number eg "100" or "-100.1"
*/
var isNumericalString = (v) => /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?$/iu.test(v);
// node_modules/motion-utils/dist/es/is-object.mjs
var isObject = (value) => typeof value === "object" && value !== null;
// node_modules/motion-utils/dist/es/is-zero-value-string.mjs
/**
* Check if the value is a zero value string like "0px" or "0%"
*/
var isZeroValueString = (v) => /^0[^.\s]+$/u.test(v);
// node_modules/motion-utils/dist/es/memo.mjs
/*#__NO_SIDE_EFFECTS__*/
function memo$1(callback) {
	let result;
	return () => {
		if (result === void 0) result = callback();
		return result;
	};
}
// node_modules/motion-utils/dist/es/noop.mjs
var noop = /*#__NO_SIDE_EFFECTS__*/ (any) => any;
// node_modules/motion-utils/dist/es/pipe.mjs
/**
* Pipe
* Compose other transformers to run linearily
* pipe(min(20), max(40))
* @param  {...functions} transformers
* @return {function}
*/
var pipe = (...transformers) => transformers.reduce((a, b) => (v) => b(a(v)));
// node_modules/motion-utils/dist/es/progress.mjs
var progress = /*#__NO_SIDE_EFFECTS__*/ (from, to, value) => {
	const range = to - from;
	return range ? (value - from) / range : 1;
};
// node_modules/motion-utils/dist/es/subscription-manager.mjs
var SubscriptionManager = class {
	constructor() {
		this.subscriptions = [];
	}
	add(handler) {
		addUniqueItem(this.subscriptions, handler);
		return () => this.remove(handler);
	}
	remove(handler) {
		removeItem(this.subscriptions, handler);
	}
	notify(a, b, c) {
		const numSubscriptions = this.subscriptions.length;
		if (!numSubscriptions) return;
		if (numSubscriptions === 1)
 /**
		* If there's only a single handler we can just call it without invoking a loop.
		*/
		this.subscriptions[0](a, b, c);
		else for (let i = 0; i < numSubscriptions; i++) {
			/**
			* Check whether the handler exists before firing as it's possible
			* the subscriptions were modified during this loop running.
			*/
			const handler = this.subscriptions[i];
			handler && handler(a, b, c);
		}
	}
	getSize() {
		return this.subscriptions.length;
	}
	clear() {
		this.subscriptions.length = 0;
	}
};
// node_modules/motion-utils/dist/es/time-conversion.mjs
/**
* Converts seconds to milliseconds
*
* @param seconds - Time in seconds.
* @return milliseconds - Converted time in milliseconds.
*/
var secondsToMilliseconds = /*#__NO_SIDE_EFFECTS__*/ (seconds) => seconds * 1e3;
var millisecondsToSeconds = /*#__NO_SIDE_EFFECTS__*/ (milliseconds) => milliseconds / 1e3;
// node_modules/motion-utils/dist/es/velocity-per-second.mjs
var velocityPerSecond = /*#__NO_SIDE_EFFECTS__*/ (velocity, frameDuration) => frameDuration ? velocity * (1e3 / frameDuration) : 0;
// node_modules/motion-utils/dist/es/easing/cubic-bezier.mjs
var calcBezier = (t, a1, a2) => t * (3 * (1 - t) * ((1 - t) * a1 + t * a2) + t * t);
/*#__NO_SIDE_EFFECTS__*/
function cubicBezier(mX1, mY1, mX2, mY2) {
	if (mX1 === mY1 && mX2 === mY2) return noop;
	return (x) => {
		let lowerBound = 0;
		let upperBound = 1;
		let t = x;
		for (let i = 0;; i++) {
			if (!(t >= lowerBound && t <= upperBound)) t = (lowerBound + upperBound) / 2;
			const currentX = calcBezier(t, mX1, mX2) - x;
			if (currentX * currentX < 1e-28 || i === 40) break;
			currentX > 0 ? upperBound = t : lowerBound = t;
			t -= currentX * 1e-7 / (calcBezier(t + 1e-7, mX1, mX2) - x - currentX);
		}
		return calcBezier(t, mY1, mY2);
	};
}
// node_modules/motion-utils/dist/es/easing/modifiers/mirror.mjs
var mirrorEasing = /*#__NO_SIDE_EFFECTS__*/ (easing) => (p) => p <= .5 ? easing(2 * p) / 2 : (2 - easing(2 * (1 - p))) / 2;
// node_modules/motion-utils/dist/es/easing/modifiers/reverse.mjs
var reverseEasing = /*#__NO_SIDE_EFFECTS__*/ (easing) => (p) => 1 - easing(1 - p);
// node_modules/motion-utils/dist/es/easing/back.mjs
var backOut = /*@__PURE__*/ cubicBezier(.33, 1.53, .69, .99);
var backIn = /*@__PURE__*/ reverseEasing(backOut);
var backInOut = /*@__PURE__*/ mirrorEasing(backIn);
// node_modules/motion-utils/dist/es/easing/anticipate.mjs
var anticipate = (p) => p >= 1 ? 1 : (p *= 2) < 1 ? .5 * backIn(p) : .5 * (2 - Math.pow(2, -10 * (p - 1)));
// node_modules/motion-utils/dist/es/easing/circ.mjs
var circIn = (p) => 1 - Math.sin(Math.acos(p));
var circOut = /* @__PURE__ */ reverseEasing(circIn);
var circInOut = /* @__PURE__ */ mirrorEasing(circIn);
// node_modules/motion-utils/dist/es/easing/ease.mjs
var easeIn = /*@__PURE__*/ cubicBezier(.42, 0, 1, 1);
var easeOut = /*@__PURE__*/ cubicBezier(0, 0, .58, 1);
var easeInOut = /*@__PURE__*/ cubicBezier(.42, 0, .58, 1);
// node_modules/motion-utils/dist/es/easing/utils/is-easing-array.mjs
var isEasingArray = /*#__NO_SIDE_EFFECTS__*/ (ease) => {
	return Array.isArray(ease) && typeof ease[0] !== "number";
};
// node_modules/motion-utils/dist/es/easing/utils/is-bezier-definition.mjs
var isBezierDefinition = /*#__NO_SIDE_EFFECTS__*/ (easing) => Array.isArray(easing) && typeof easing[0] === "number";
// node_modules/motion-utils/dist/es/easing/utils/map.mjs
var easingLookup = {
	linear: noop,
	easeIn,
	easeInOut,
	easeOut,
	circIn,
	circInOut,
	circOut,
	backIn,
	backInOut,
	backOut,
	anticipate
};
var isValidEasing = (easing) => {
	return typeof easing === "string";
};
var easingDefinitionToFunction = (definition) => {
	if (/* @__PURE__ */ isBezierDefinition(definition)) {
		const [x1, y1, x2, y2] = definition;
		return /* @__PURE__ */ cubicBezier(x1, y1, x2, y2);
	} else if (isValidEasing(definition)) return easingLookup[definition];
	return definition;
};
// node_modules/motion-dom/dist/es/frameloop/frame-data.mjs
/**
* The frameloop's state, kept apart from the frameloop itself so that
* reading it doesn't bundle the scheduler.
*/
var frameData = {
	delta: 0,
	timestamp: 0,
	isProcessing: false
};
// node_modules/motion-dom/dist/es/frameloop/sync-time.mjs
var now;
function clearTime() {
	now = void 0;
}
/**
* An eventloop-synchronous alternative to performance.now().
*
* Ensures that time measurements remain consistent within a synchronous context.
* Usually calling performance.now() twice within the same synchronous context
* will return different values which isn't useful for animations when we're usually
* trying to sync animations to the same frame.
*/
var time$1 = {
	now: () => {
		if (now === void 0) time$1.set(frameData.isProcessing || MotionGlobalConfig.useManualTiming ? frameData.timestamp : performance.now());
		return now;
	},
	set: (newTime) => {
		now = newTime;
		queueMicrotask(clearTime);
	}
};
// node_modules/motion-dom/dist/es/animation/generators/utils/velocity.mjs
var velocitySampleDuration = 5;
function getGeneratorVelocity(resolveValue, t, current) {
	const prevT = Math.max(t - velocitySampleDuration, 0);
	return /* @__PURE__ */ velocityPerSecond(current - resolveValue(prevT), t - prevT);
}
/**
* A generator's velocity at time t in units/second: analytical where the
* generator provides it (springs), otherwise by finite difference. Before
* the animation has started this is its initial velocity.
*/
function calcGeneratorVelocity(generator, t, initialVelocity = 0) {
	if (t <= 0) return initialVelocity;
	return generator.velocity ? generator.velocity(t) : getGeneratorVelocity((s) => generator.next(s).value, t, generator.next(t).value);
}
// node_modules/motion-dom/dist/es/render/dom/is-css-var.mjs
var isCSSVar = (name) => name.startsWith("--");
// node_modules/motion-dom/dist/es/effects/style/output.mjs
/**
* The style effect's output to an element. Animations hand their values to
* these rather than writing styles or starting WAAPI animations themselves.
*/
/**
* Write a style, or a CSS variable, as an inline style.
*/
function setStyle(element, name, value) {
	isCSSVar(name) ? element.style.setProperty(name, value) : element.style[name] = value;
}
/**
* Start a WAAPI animation of an element's styles.
*/
var animateStyle = (element, keyframes, options) => element.animate(keyframes, options);
/**
* Make a WAAPI animation of an element's styles that starts when its
* startTime is set. Playing it first, as element.animate() does, would
* leave WebKit holding that play's ready time once startTime ends the
* play, and it uses that for the next updatePlaybackRate(), so the
* animation would jump.
*/
var createStyleAnimation = (element, keyframes, options) => new Animation(new KeyframeEffect(element, keyframes, options));
// node_modules/motion-dom/dist/es/animation/keyframes/get-final.mjs
function getFinalKeyframe(keyframes, { repeat, repeatType = "loop" }, finalKeyframe, speed = 1) {
	/**
	* The first and last keyframes that aren't null, and how many there
	* are. Found in one pass rather than filtering into a new array, as
	* this runs for every value of every animation.
	*/
	let first;
	let last;
	let numResolved = 0;
	for (let i = 0; i < keyframes.length; i++) {
		const keyframe = keyframes[i];
		if (keyframe !== null) {
			if (!numResolved++) first = keyframe;
			last = keyframe;
		}
	}
	const index = speed < 0 || repeat && repeatType !== "loop" && repeat % 2 === 1 ? 0 : numResolved - 1;
	return !index || finalKeyframe === void 0 ? index ? last : first : finalKeyframe;
}
// node_modules/motion-dom/dist/es/animation/waapi/utils/linear.mjs
var generateLinearEasing = (easing, duration, resolution = 10) => {
	let points = "";
	const numPoints = Math.max(Math.round(duration / resolution), 2);
	for (let i = 0; i < numPoints; i++) points += Math.round(easing(i / (numPoints - 1)) * 1e4) / 1e4 + ", ";
	return `linear(${points.substring(0, points.length - 2)})`;
};
// node_modules/motion-dom/dist/es/animation/generators/utils/calc-duration.mjs
/**
* Implement a practical max duration for keyframe generation
* to prevent infinite loops
*/
var maxGeneratorDuration = 2e4;
function calcGeneratorDuration(generator, timeStep = 50, maxDuration = maxGeneratorDuration, keyframes) {
	let duration = 0;
	let state = generator.next(duration);
	keyframes?.push(state.value);
	while (!state.done && duration < maxDuration) {
		duration += timeStep;
		state = generator.next(duration);
		keyframes?.push(state.value);
	}
	return duration >= maxDuration ? 1e400 : duration;
}
// node_modules/motion-dom/dist/es/animation/generators/utils/create-generator-easing.mjs
/**
* Create a progress => progress easing function from a generator.
*/
function createGeneratorEasing(options, scale = 100, createGenerator) {
	/**
	* The easing is generated over 0 - scale, but velocity is in the
	* value's own units, so scale it to match. Otherwise an interrupted
	* spring hands off the wrong speed, or direction. Keyframes with
	* units (colours, filters, mixed units) give NaN, which is falsy,
	* so their velocity passes through unscaled.
	*/
	const { keyframes: k, velocity: v } = options;
	const delta = k && k[k.length - 1] - k[0];
	const generator = createGenerator({
		...options,
		velocity: v && delta ? v * scale / delta : v,
		keyframes: [0, scale]
	});
	const duration = Math.min(calcGeneratorDuration(generator), maxGeneratorDuration);
	return {
		type: "keyframes",
		ease: (progress) => {
			return generator.next(duration * progress).value / scale;
		},
		duration: /* @__PURE__ */ millisecondsToSeconds(duration)
	};
}
// node_modules/motion-dom/dist/es/animation/generators/spring.mjs
var defaultStiffness = 100;
var defaultDamping = 10;
var defaultMass = 1;
var defaultDuration = 800;
var defaultBounce = .3;
var defaultVisualDuration = .3;
var restSpeedGranular = .01;
var restSpeedDefault = 2;
var restDeltaGranular = .005;
var restDeltaDefault = .5;
var minDuration = .01;
var maxDuration = 10;
var minDamping = .05;
/**
* Maps bounce to a damping ratio as SwiftUI does: 0 is critically damped, and
* it approaches undamped towards 1 and infinitely overdamped towards -1. Both
* ends are limited so the spring still moves and settles.
*/
var bounceToDampingRatio = (bounce) => bounce < 0 ? 1 / Math.max(1 + bounce, minDamping) : Math.max(1 - bounce, minDamping);
/**
* Scales an overdamped spring's undamped frequency so that, at its defining
* time, it has as far left to go as the critically damped spring that's
* criticalFreqTime radians in by then. A negative bounce then changes the
* shape of the curve, not when it arrives. 1 at a damping ratio of 1, so
* there's no jump at a bounce of 0.
*
* Solved by Newton on the remaining distance (times fast - slow), which is
* convex from criticalFreqTime onwards. criticalFreqTime is always below the
* answer, so it converges from below without overshooting.
*/
function overdampedFreqScale(dampingRatio, criticalFreqTime) {
	if (!(dampingRatio > 1)) return 1;
	const root = Math.sqrt(dampingRatio * dampingRatio - 1);
	const slow = dampingRatio - root;
	const fast = dampingRatio + root;
	const target = 2 * root * Math.exp(-criticalFreqTime) * (1 + criticalFreqTime);
	return approximateRoot((freqTime) => fast * Math.exp(-slow * freqTime) - slow * Math.exp(-fast * freqTime) - target, (freqTime) => Math.exp(-fast * freqTime) - Math.exp(-slow * freqTime), criticalFreqTime) / criticalFreqTime;
}
function calcAngularFreq(undampedFreq, dampingRatio) {
	return undampedFreq * Math.sqrt(1 - dampingRatio * dampingRatio);
}
var rootIterations = 12;
function approximateRoot(envelope, derivative, initialGuess) {
	let result = initialGuess;
	for (let i = 1; i < rootIterations; i++) result = result - envelope(result) / derivative(result);
	return result;
}
/**
* This is ported from the Framer implementation of duration-based spring resolution.
*/
var safeMin = .001;
/**
* Assumes zero initial velocity and the default mass: duration springs start
* from rest so they end exactly at their duration. Only resolves without
* valid physics. Returns NaN physics when the root search doesn't converge.
*/
function findSpring({ duration = defaultDuration, bounce = defaultBounce }) {
	let envelope;
	let derivative;
	const dampingRatio = bounceToDampingRatio(bounce);
	duration = clamp(minDuration, maxDuration, /* @__PURE__ */ millisecondsToSeconds(duration));
	if (dampingRatio < 1) {
		/**
		* Underdamped spring
		*/
		envelope = (undampedFreq) => {
			const exponentialDecay = undampedFreq * dampingRatio;
			const delta = exponentialDecay * duration;
			const b = calcAngularFreq(undampedFreq, dampingRatio);
			const c = Math.exp(-delta);
			return safeMin - exponentialDecay / b * c;
		};
		derivative = (undampedFreq) => {
			const delta = undampedFreq * dampingRatio * duration;
			const e = dampingRatio * dampingRatio * undampedFreq * undampedFreq * duration;
			const f = Math.exp(-delta);
			const g = calcAngularFreq(undampedFreq * undampedFreq, dampingRatio);
			return (-envelope(undampedFreq) + safeMin > 0 ? -1 : 1) * -e * f / g;
		};
	} else {
		/**
		* Critically-damped spring. Overdamped springs reuse this root,
		* scaled below.
		*/
		envelope = (undampedFreq) => {
			return -.001 + Math.exp(-undampedFreq * duration) * (undampedFreq * duration + 1);
		};
		derivative = (undampedFreq) => {
			return Math.exp(-undampedFreq * duration) * (-undampedFreq * (duration * duration));
		};
	}
	const initialGuess = 5 / duration;
	const criticalFreq = approximateRoot(envelope, derivative, initialGuess);
	const undampedFreq = criticalFreq * overdampedFreqScale(dampingRatio, criticalFreq * duration);
	const stiffness = undampedFreq * undampedFreq;
	return {
		stiffness,
		damping: dampingRatio * 2 * Math.sqrt(stiffness),
		duration: /* @__PURE__ */ secondsToMilliseconds(duration)
	};
}
/**
* Spring physics must be finite. stiffness and mass are also divisors so must
* be positive, whereas a damping of 0 is a valid, perpetually oscillating
* spring. Relational rather than Number.isFinite so numeric strings still
* coerce.
*/
var isValidPhysics = (value, canBeZero) => (canBeZero ? value >= 0 : value > 0) && value < 1e400;
/**
* Returns value if it's usable spring physics, otherwise undefined so callers
* fall back to the default. An explicit `undefined`, e.g. from a forwarded
* optional prop, must fall back too. Invalid physics would otherwise resolve
* to NaN spring values that never report done.
*/
function resolvePhysics(value, canBeZero) {
	if (isValidPhysics(value, canBeZero)) return value;
}
function getSpringOptions(options) {
	/**
	* Resolve physics before choosing between physics- and duration-based
	* resolution, so an invalid stiffness doesn't also silently discard a
	* valid duration/bounce.
	*/
	const validStiffness = resolvePhysics(options.stiffness);
	const validDamping = resolvePhysics(options.damping, true);
	const validMass = resolvePhysics(options.mass);
	const springOptions = {
		...options,
		stiffness: validStiffness ?? defaultStiffness,
		damping: validDamping ?? defaultDamping,
		mass: validMass ?? defaultMass,
		isResolvedFromDuration: false,
		isTimeDefined: (validStiffness ?? validDamping ?? validMass) === void 0 && (options.duration !== void 0 || options.bounce !== void 0)
	};
	if (springOptions.isTimeDefined) {
		if (options.visualDuration) {
			const dampingRatio = bounceToDampingRatio(options.bounce || 0);
			const root = 2 * Math.PI / (options.visualDuration * 1.2) * overdampedFreqScale(dampingRatio, 2 * Math.PI / 1.2);
			springOptions.stiffness = root * root;
			springOptions.damping = 2 * dampingRatio * Math.sqrt(springOptions.stiffness);
		} else {
			Object.assign(springOptions, findSpring(springOptions));
			springOptions.isResolvedFromDuration = true;
		}
		/**
		* Time options can degenerate: a NaN bounce gives a NaN damping, an
		* infinite visualDuration a 0 stiffness, and findSpring NaN for both
		* when it doesn't converge. Replace the two together, so the
		* relationship duration resolution establishes between them is never
		* left half-overwritten.
		*/
		if (!isValidPhysics(springOptions.stiffness) || !isValidPhysics(springOptions.damping, true)) {
			springOptions.stiffness = defaultStiffness;
			springOptions.damping = defaultDamping;
		}
	}
	return springOptions;
}
function springGenerator(optionsOrVisualDuration = defaultVisualDuration, bounce = defaultBounce) {
	const options = typeof optionsOrVisualDuration !== "object" ? {
		visualDuration: optionsOrVisualDuration,
		keyframes: [0, 1],
		bounce
	} : optionsOrVisualDuration;
	const origin = options.keyframes[0];
	const target = options.keyframes[options.keyframes.length - 1];
	/**
	* This is the Iterator-spec return value. We ensure it's mutable rather than using a generator
	* to reduce GC during animation.
	*/
	const state = {
		done: false,
		value: origin
	};
	const { stiffness, damping, mass, duration, isResolvedFromDuration, isTimeDefined } = getSpringOptions(options);
	/**
	* A duration spring must end exactly at its duration, and it's settled
	* from rest by then. Inherited velocity could leave it still moving, so
	* it starts from rest. Every other spring, visualDuration included, ends
	* when it comes to rest, so inherits velocity as its initial condition.
	*/
	const inheritVelocity = (velocity) => isResolvedFromDuration ? 0 : -/* @__PURE__ */ millisecondsToSeconds(velocity);
	const dampingRatio = damping / (2 * Math.sqrt(stiffness * mass));
	const undampedAngularFreq = /* @__PURE__ */ millisecondsToSeconds(Math.sqrt(stiffness / mass));
	const decay = dampingRatio * undampedAngularFreq;
	/**
	* Everything that changes when the spring is retargeted: written by
	* retarget() and update(), read by the resolvers. Grouped on one object,
	* like the coefficients (c) below. Writing doubles to object fields
	* measured marginally faster than to captured let variables in optimised
	* code; neither allocates, so this is a grouping choice, not a GC one.
	*/
	const s = {
		target,
		delta: target - origin,
		velocity: inheritVelocity(options.velocity) || 0,
		restSpeed: 0,
		restDelta: 0
	};
	/**
	* If we're working on a granular scale, use smaller defaults for determining
	* when the spring is finished.
	*
	* These defaults have been selected empirically based on what strikes a good
	* ratio between feeling good and finishing as soon as changes are imperceptible.
	*/
	const setRestThresholds = () => {
		const isGranularScale = Math.abs(s.delta) < 5;
		s.restSpeed = options.restSpeed || (isGranularScale ? restSpeedGranular : restSpeedDefault);
		s.restDelta = options.restDelta || (isGranularScale ? restDeltaGranular : restDeltaDefault);
	};
	setRestThresholds();
	let resolveSpring;
	let resolveVelocity;
	/**
	* Derives the coefficients that depend on origin, target and initial
	* velocity. Called once now and again whenever the spring is retargeted.
	*/
	let update;
	if (dampingRatio < 1) {
		const angularFreq = calcAngularFreq(undampedAngularFreq, dampingRatio);
		/**
		* A is the position coefficient, sinC/cosC the coefficients of the
		* analytical derivative (px/ms). The exp/sin/cos terms depend only
		* on t, so they're memoized by t independently of the target: a
		* spring retargeted every frame samples the same t each frame and
		* skips the transcendentals entirely.
		*/
		const c = {
			A: 0,
			sinC: 0,
			cosC: 0,
			t: -1,
			env: 0,
			sin: 0,
			cos: 0
		};
		update = () => {
			c.A = (s.velocity + decay * s.delta) / angularFreq;
			c.sinC = decay * c.A + s.delta * angularFreq;
			c.cosC = decay * s.delta - c.A * angularFreq;
		};
		const sample = (t) => {
			if (t !== c.t) {
				c.t = t;
				c.env = Math.exp(-decay * t);
				c.sin = Math.sin(angularFreq * t);
				c.cos = Math.cos(angularFreq * t);
			}
		};
		resolveSpring = (t) => {
			sample(t);
			return s.target - c.env * (c.A * c.sin + s.delta * c.cos);
		};
		resolveVelocity = (t) => {
			sample(t);
			return c.env * (c.sinC * c.sin + c.cosC * c.cos);
		};
	} else if (dampingRatio === 1) {
		const c = { C: 0 };
		update = () => {
			c.C = s.velocity + undampedAngularFreq * s.delta;
		};
		resolveSpring = (t) => s.target - Math.exp(-undampedAngularFreq * t) * (s.delta + c.C * t);
		resolveVelocity = (t) => Math.exp(-undampedAngularFreq * t) * (undampedAngularFreq * c.C * t - s.velocity);
	} else {
		/**
		* Overdamped spring: the sum of a slow and a fast decaying
		* exponential, so no term can overflow however heavily it's damped.
		*/
		const dampedAngularFreq = undampedAngularFreq * Math.sqrt(dampingRatio * dampingRatio - 1);
		const slow = decay - dampedAngularFreq;
		const fast = decay + dampedAngularFreq;
		/**
		* Physics-defined springs keep a non-physical limit: once
		* dampedAngularFreq * t passes 300, both terms decay at the damping
		* rate. Heavily overdamped drag springs (dragElastic: 0,
		* dragTransition) rely on this to settle almost at once rather than
		* creep at stiffness / damping. It only applies when reached within
		* 300ms (a dampedAngularFreq of 1 rad/ms), so it reads as a stiff
		* spring snapping into place: any later and it cuts off a slow spring
		* that's visibly still moving (#1207). Negative bounce needs the
		* exact curve, so time-defined springs are exempt.
		*/
		const limit = dampedAngularFreq < 1 || isTimeDefined ? 1e400 : 300 / dampedAngularFreq;
		const decayAt = (rate, t) => Math.exp(t > limit ? (decay - rate) * limit - decay * t : -rate * t);
		const c = {
			S: 0,
			F: 0
		};
		update = () => {
			const P = (s.velocity + decay * s.delta) / dampedAngularFreq;
			c.S = (s.delta + P) / 2;
			c.F = (s.delta - P) / 2;
		};
		resolveSpring = (t) => s.target - c.S * decayAt(slow, t) - c.F * decayAt(fast, t);
		resolveVelocity = (t) => slow * c.S * decayAt(slow, t) + fast * c.F * decayAt(fast, t);
	}
	update();
	const calculatedDuration = isResolvedFromDuration ? duration || null : null;
	const generator = {
		calculatedDuration,
		/**
		* Aim the spring at a new target from its current position and
		* velocity, reusing the resolved physics and closures.
		*/
		retarget: (keyframes, newVelocity) => {
			s.target = keyframes[keyframes.length - 1];
			s.delta = s.target - keyframes[0];
			s.velocity = inheritVelocity(newVelocity);
			if (!(options.restSpeed && options.restDelta)) setRestThresholds();
			generator.calculatedDuration = calculatedDuration;
			state.done = false;
			update();
		},
		velocity: (t) => /* @__PURE__ */ secondsToMilliseconds(resolveVelocity(t)),
		next: (t) => {
			const current = resolveSpring(t);
			if (!isResolvedFromDuration) {
				const currentVelocity = /* @__PURE__ */ secondsToMilliseconds(resolveVelocity(t));
				state.done = Math.abs(currentVelocity) <= s.restSpeed && Math.abs(s.target - current) <= s.restDelta;
			} else state.done = t >= duration;
			state.value = state.done ? s.target : current;
			return state;
		},
		toString: () => {
			const easingDuration = Math.min(calcGeneratorDuration(generator), maxGeneratorDuration);
			const easing = generateLinearEasing((progress) => generator.next(easingDuration * progress).value, easingDuration, 30);
			return easingDuration + "ms " + easing;
		}
	};
	return generator;
}
var spring = /* @__PURE__ */ Object.assign(springGenerator, { applyToOptions: (options) => {
	const generatorOptions = createGeneratorEasing(options, 100, springGenerator);
	options.ease = generatorOptions.ease;
	options.duration = /* @__PURE__ */ secondsToMilliseconds(generatorOptions.duration);
	options.type = "keyframes";
	return options;
} });
// node_modules/motion-dom/dist/es/animation/generators/inertia.mjs
function inertia({ keyframes, velocity = 0, power = .8, timeConstant = 325, bounceDamping = 10, bounceStiffness = 500, modifyTarget, min, max, restDelta = .5, restSpeed }) {
	const origin = keyframes[0];
	const state = {
		done: false,
		value: origin
	};
	const isOutOfBounds = (v) => v < min || v > max;
	const nearestBoundary = (v) => {
		if (min === void 0) return max;
		if (max === void 0) return min;
		return Math.abs(min - v) < Math.abs(max - v) ? min : max;
	};
	let amplitude = power * velocity;
	const ideal = origin + amplitude;
	const target = modifyTarget ? modifyTarget(ideal) : ideal;
	/**
	* If the target has changed we need to re-calculate the amplitude, otherwise
	* the animation will start from the wrong position.
	*/
	if (target !== ideal) amplitude = target - origin;
	const calcDelta = (t) => -amplitude * Math.exp(-t / timeConstant);
	const applyFriction = (t) => {
		const delta = calcDelta(t);
		state.done = Math.abs(delta) <= restDelta;
		state.value = state.done ? target : t ? target + delta : origin;
	};
	/**
	* Ideally this would resolve for t in a stateless way, we could
	* do that by always precalculating the animation but as we know
	* this will be done anyway we can assume that spring will
	* be discovered during that.
	*/
	let timeReachedBoundary;
	let spring$1;
	const checkCatchBoundary = (t) => {
		if (!isOutOfBounds(state.value)) return;
		timeReachedBoundary = t;
		spring$1 = spring({
			keyframes: [state.value, nearestBoundary(state.value)],
			/**
			* The friction curve is target + calcDelta(t), so its exact
			* derivative is -calcDelta(t) / timeConstant in units/ms,
			* converted here to the units/second expected by spring.
			*/
			velocity: -calcDelta(t) / timeConstant * 1e3,
			damping: bounceDamping,
			stiffness: bounceStiffness,
			restDelta,
			restSpeed
		});
	};
	checkCatchBoundary(0);
	return {
		calculatedDuration: null,
		next: (t) => {
			/**
			* We need to resolve the friction to figure out if we need a
			* spring but we don't want to do this twice per frame. So here
			* we flag if we updated for this frame and later if we did
			* we can skip doing it again.
			*/
			let hasUpdatedFrame = false;
			if (!spring$1 && timeReachedBoundary === void 0) {
				hasUpdatedFrame = true;
				applyFriction(t);
				checkCatchBoundary(t);
			}
			/**
			* If we have a spring and the provided t is beyond the moment the friction
			* animation crossed the min/max boundary, use the spring.
			*/
			if (timeReachedBoundary !== void 0 && t >= timeReachedBoundary) return spring$1.next(t - timeReachedBoundary);
			else {
				!hasUpdatedFrame && applyFriction(t);
				return state;
			}
		}
	};
}
// node_modules/motion-dom/dist/es/frameloop/order.mjs
var stepsOrder = [
	"setup",
	"read",
	"resolveKeyframes",
	"preUpdate",
	"update",
	"preRender",
	"render",
	"postRender"
];
// node_modules/motion-dom/dist/es/frameloop/render-step.mjs
function createRenderStep(runNextFrame) {
	/**
	* We create and reuse two queues, one to queue jobs for the current frame
	* and one for the next. We reuse to avoid triggering GC after x frames.
	*/
	let thisFrame = /* @__PURE__ */ new Set();
	let nextFrame = /* @__PURE__ */ new Set();
	/**
	* Track whether we're currently processing jobs in this step. This way
	* we can decide whether to schedule new jobs for this frame or next.
	*/
	let isProcessing = false;
	let flushNextFrame = false;
	/**
	* The callback currently running. If it schedules itself with `immediate`
	* it's left in place, so as before it doesn't run again this step.
	*/
	let running;
	/**
	* A set of processes which were marked keepAlive when scheduled.
	* A keepAlive process is always also held by a frame queue until
	* it's cancelled, so a Set has the same lifetime semantics as a
	* WeakSet here while being considerably faster to query every frame.
	*/
	const toKeepAlive = /* @__PURE__ */ new Set();
	/**
	* Set by process() before any callback runs.
	*/
	let latestFrameData;
	function triggerCallback(callback) {
		if (toKeepAlive.has(callback)) {
			nextFrame.add(callback);
			runNextFrame();
		}
		/**
		* Like the browser's own frame callbacks, one that throws mustn't
		* stop the others, or this step would stay marked as processing and
		* no more frames would run. The error is rethrown in a microtask so
		* it's still reported.
		*/
		try {
			(running = callback)(latestFrameData);
		} catch (error) {
			queueMicrotask(() => {
				throw error;
			});
		}
	}
	const step = {
		/**
		* Schedule a process to run on the next frame.
		*/
		schedule: (callback, keepAlive = false, immediate = false) => {
			const addToCurrentFrame = immediate && isProcessing;
			const queue = addToCurrentFrame ? thisFrame : nextFrame;
			if (keepAlive) toKeepAlive.add(callback);
			/**
			* A callback scheduled with `immediate` during processing may
			* already have run this step (for instance, a value it reads was
			* changed by a later callback). Re-adding moves it to the end of
			* the queue, so it runs again. The running callback is excluded,
			* so one that re-schedules itself can't loop forever.
			*/
			addToCurrentFrame && callback !== running && queue.delete(callback);
			queue.add(callback);
			return callback;
		},
		/**
		* Cancel the provided callback from running on the next frame.
		*/
		cancel: (callback) => {
			nextFrame.delete(callback);
			toKeepAlive.delete(callback);
		},
		/**
		* Execute all schedule callbacks.
		*/
		process: (frameData) => {
			latestFrameData = frameData;
			/**
			* If we're already processing we've probably been triggered by a flushSync
			* inside an existing process. Instead of executing, mark flushNextFrame
			* as true and ensure we flush the following frame at the end of this one.
			*/
			if (isProcessing) {
				flushNextFrame = true;
				return;
			}
			isProcessing = true;
			const prevFrame = thisFrame;
			thisFrame = nextFrame;
			nextFrame = prevFrame;
			thisFrame.forEach(triggerCallback);
			thisFrame.clear();
			running = void 0;
			isProcessing = false;
			if (flushNextFrame) {
				flushNextFrame = false;
				step.process(frameData);
			}
		}
	};
	return step;
}
// node_modules/motion-dom/dist/es/frameloop/batcher.mjs
var maxElapsed$1 = 40;
function createRenderBatcher(scheduleNextBatch, allowKeepAlive, state = {
	delta: 0,
	timestamp: 0,
	isProcessing: false
}) {
	let runNextFrame = false;
	let useDefaultElapsed = true;
	const flagRunNextFrame = () => runNextFrame = true;
	const steps = {};
	const schedule = {};
	for (const key of stepsOrder) {
		const step = steps[key] = createRenderStep(flagRunNextFrame);
		schedule[key] = (process, keepAlive = false, immediate = false) => {
			if (!runNextFrame) wake();
			return step.schedule(process, keepAlive, immediate);
		};
	}
	const { setup, read, resolveKeyframes, preUpdate, update, preRender, render, postRender } = steps;
	const processBatch = () => {
		const useManualTiming = MotionGlobalConfig.useManualTiming;
		const timestamp = useManualTiming ? state.timestamp : performance.now();
		runNextFrame = false;
		if (!useManualTiming) state.delta = useDefaultElapsed ? 1e3 / 60 : Math.max(Math.min(timestamp - state.timestamp, maxElapsed$1), 1);
		state.timestamp = timestamp;
		state.isProcessing = true;
		setup.process(state);
		read.process(state);
		resolveKeyframes.process(state);
		preUpdate.process(state);
		update.process(state);
		preRender.process(state);
		render.process(state);
		postRender.process(state);
		state.isProcessing = false;
		if (runNextFrame && allowKeepAlive) {
			useDefaultElapsed = false;
			scheduleNextBatch(processBatch);
		}
	};
	const wake = () => {
		runNextFrame = true;
		useDefaultElapsed = true;
		if (!state.isProcessing) scheduleNextBatch(processBatch);
	};
	const cancel = (process) => {
		for (let i = 0; i < stepsOrder.length; i++) steps[stepsOrder[i]].cancel(process);
	};
	return {
		schedule,
		cancel,
		state,
		steps
	};
}
// node_modules/motion-dom/dist/es/frameloop/frame.mjs
var frameBatcher = /* @__PURE__ */ createRenderBatcher(typeof requestAnimationFrame !== "undefined" ? requestAnimationFrame : noop, true, frameData);
var frame = /* @__PURE__ */ (() => frameBatcher.schedule)();
var cancelFrame = /* @__PURE__ */ (() => frameBatcher.cancel)();
// node_modules/motion-dom/dist/es/animation/drivers/frame.mjs
var frameloopDriver = (update) => {
	const passTimestamp = ({ timestamp }) => update(timestamp);
	return {
		start: (keepAlive = true) => frame.update(passTimestamp, keepAlive),
		stop: () => cancelFrame(passTimestamp),
		/**
		* If we're processing this frame we can use the
		* framelocked timestamp to keep things in sync.
		*/
		now: () => frameData.isProcessing ? frameData.timestamp : time$1.now()
	};
};
// node_modules/motion-dom/dist/es/value/types/utils/sanitize.mjs
var sanitize = (v) => Math.round(v * 1e5) / 1e5;
// node_modules/motion-dom/dist/es/animation/utils/is-css-variable.mjs
var checkStringStartsWith = (token) => (key) => typeof key === "string" && key.startsWith(token);
var isCSSVariableName = /*@__PURE__*/ checkStringStartsWith("--");
var startsAsVariableToken = /*@__PURE__*/ checkStringStartsWith("var(--");
var isCSSVariableToken = (value) => {
	if (!startsAsVariableToken(value)) return false;
	return singleCssVariableRegex.test(value.split("/*")[0].trim());
};
var singleCssVariableRegex = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
/**
* Check if a value contains a CSS variable anywhere (e.g. inside calc()).
* Unlike isCSSVariableToken which checks if the value IS a var() token,
* this checks if the value CONTAINS var() somewhere in the string.
*/
function containsCSSVariable(value) {
	if (typeof value !== "string") return false;
	return value.split("/*")[0].includes("var(--");
}
// node_modules/motion-dom/dist/es/value/types/numbers/index.mjs
var test$1 = (v) => typeof v === "number";
var number = {
	test: test$1,
	parse: parseFloat,
	transform: (v) => v
};
var alpha = {
	test: test$1,
	parse: parseFloat,
	transform: (v) => clamp(0, 1, v)
};
var scale = {
	test: test$1,
	parse: parseFloat,
	transform: (v) => v,
	default: 1
};
// node_modules/motion-dom/dist/es/value/types/utils/float-regex.mjs
/**
* A CSS number, including an exponent (1e-7), which is how JavaScript
* prints small numbers.
*/
var floatRegex = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/giu;
// node_modules/motion-dom/dist/es/value/types/utils/single-color-regex.mjs
var singleColorRegex = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))$/iu;
// node_modules/motion-dom/dist/es/value/types/color/utils.mjs
/**
* Returns true if the provided string is a color, ie rgba(0,0,0,0) or #000,
* but false if a number or multiple colors
*/
var isColorString = (type, testProp) => (v) => {
	return Boolean(typeof v === "string" && singleColorRegex.test(v) && v.startsWith(type) || testProp && v != null && Object.prototype.hasOwnProperty.call(v, testProp));
};
var splitColor = (aName, bName, cName) => (v) => {
	if (typeof v !== "string") return v;
	const [a, b, c, alpha] = v.match(floatRegex);
	return {
		[aName]: parseFloat(a),
		[bName]: parseFloat(b),
		[cName]: parseFloat(c),
		alpha: alpha !== void 0 ? parseFloat(alpha) : 1
	};
};
// node_modules/motion-dom/dist/es/value/types/color/rgba.mjs
var rgbUnit = {
	test: (v) => typeof v === "number",
	parse: parseFloat,
	transform: (v) => Math.round(clamp(0, 255, v))
};
var rgbaTransform = ({ red, green, blue, alpha: alpha$1 = 1 }) => "rgba(" + rgbUnit.transform(red) + ", " + rgbUnit.transform(green) + ", " + rgbUnit.transform(blue) + ", " + sanitize(alpha.transform(alpha$1)) + ")";
var rgba = {
	test: /*@__PURE__*/ isColorString("rgb", "red"),
	parse: /*@__PURE__*/ splitColor("red", "green", "blue"),
	transform: rgbaTransform
};
// node_modules/motion-dom/dist/es/value/types/color/hex.mjs
/**
* #FF0000 has two characters per channel, #F00 one, which is doubled.
*/
var channel = (v, i, size) => {
	const c = v.substring(1 + i * size, 1 + (i + 1) * size);
	return size > 1 ? c : c + c;
};
function parseHex(v) {
	const size = v.length > 5 ? 2 : 1;
	const alpha = channel(v, 3, size);
	return {
		red: parseInt(channel(v, 0, size), 16),
		green: parseInt(channel(v, 1, size), 16),
		blue: parseInt(channel(v, 2, size), 16),
		alpha: alpha ? parseInt(alpha, 16) / 255 : 1
	};
}
var hex = {
	test: /*@__PURE__*/ isColorString("#"),
	parse: parseHex,
	transform: rgbaTransform
};
// node_modules/motion-dom/dist/es/value/types/numbers/units.mjs
var createUnitType = /*#__NO_SIDE_EFFECTS__*/ (unit) => ({
	test: (v) => typeof v === "string" && v.endsWith(unit) && v.split(" ").length === 1,
	parse: parseFloat,
	transform: (v) => `${v}${unit}`
});
var degrees = /*@__PURE__*/ createUnitType("deg");
var percent = /*@__PURE__*/ createUnitType("%");
var px = /*@__PURE__*/ createUnitType("px");
var vh = /*@__PURE__*/ createUnitType("vh");
var vw = /*@__PURE__*/ createUnitType("vw");
var progressPercentage = /*@__PURE__*/ (() => ({
	...percent,
	parse: (v) => percent.parse(v) / 100,
	transform: (v) => percent.transform(v * 100)
}))();
// node_modules/motion-dom/dist/es/value/types/color/hsla.mjs
var hsla = {
	test: /*@__PURE__*/ isColorString("hsl", "hue"),
	parse: /*@__PURE__*/ splitColor("hue", "saturation", "lightness"),
	transform: ({ hue, saturation, lightness, alpha: alpha$1 = 1 }) => {
		return "hsla(" + Math.round(hue) + ", " + percent.transform(sanitize(saturation)) + ", " + percent.transform(sanitize(lightness)) + ", " + sanitize(alpha.transform(alpha$1)) + ")";
	}
};
// node_modules/motion-dom/dist/es/value/types/color/index.mjs
var color = {
	test: (v) => rgba.test(v) || hex.test(v) || hsla.test(v),
	parse: (v) => {
		if (rgba.test(v)) return rgba.parse(v);
		else if (hsla.test(v)) return hsla.parse(v);
		else return hex.parse(v);
	},
	transform: (v) => {
		return typeof v === "string" ? v : v.hasOwnProperty("red") ? rgba.transform(v) : hsla.transform(v);
	},
	getAnimatableNone: (v) => {
		const parsed = color.parse(v);
		parsed.alpha = 0;
		return color.transform(parsed);
	}
};
// node_modules/motion-dom/dist/es/value/types/complex/index.mjs
/**
* Non-global copies of floatRegex and colorRegex so test() can use .test()
* (no match array, stops at the first token) without lastIndex state.
* Literals rather than new RegExp(x.source), so importing this module has
* no side effects. Keep them in step with ../utils.
*/
var hasFloat = /-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/;
var hasColor = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\))/i;
function test(v) {
	return isNaN(v) && typeof v === "string" && hasComplexValues(v);
}
var NUMBER_TOKEN = "number";
var COLOR_TOKEN = "color";
var VAR_TOKEN = "var";
var VAR_FUNCTION_TOKEN = "var(";
var SPLIT_TOKEN = "${}";
var complexRegex = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+(?:e[-+]?\d+)?%?[,\s]+){2}-?[\d.]+(?:e[-+]?\d+)?%?\s*(?:[,/]\s*)?(?:(?:\b\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?(?![a-z]*\()/giu;
/**
* Whether analyseComplexValue(value) would find any values, without
* tokenising the string. CSS variables are resolved before this is
* used, so it's enough to look for a number or a color.
*/
function hasComplexValues(value) {
	const asString = value.toString();
	return hasFloat.test(asString) || hasColor.test(asString);
}
function analyseComplexValue(value) {
	const originalValue = value.toString();
	const values = [];
	const indexes = {
		color: [],
		number: [],
		var: []
	};
	const types = [];
	let i = 0;
	return {
		values,
		split: originalValue.replace(complexRegex, (parsedValue) => {
			if (color.test(parsedValue)) {
				indexes.color.push(i);
				types.push(COLOR_TOKEN);
				values.push(color.parse(parsedValue));
			} else if (parsedValue.startsWith(VAR_FUNCTION_TOKEN)) {
				indexes.var.push(i);
				types.push(VAR_TOKEN);
				values.push(parsedValue);
			} else {
				indexes.number.push(i);
				types.push(NUMBER_TOKEN);
				values.push(parseFloat(parsedValue));
			}
			++i;
			return SPLIT_TOKEN;
		}).split(SPLIT_TOKEN),
		indexes,
		types
	};
}
function parseComplexValue(v) {
	return analyseComplexValue(v).values;
}
function buildTransformer({ split, types }) {
	const numSections = split.length;
	return (v) => {
		let output = "";
		for (let i = 0; i < numSections; i++) {
			output += split[i];
			if (v[i] !== void 0) {
				const type = types[i];
				if (type === NUMBER_TOKEN) output += sanitize(v[i]);
				else if (type === COLOR_TOKEN) output += color.transform(v[i]);
				else output += v[i];
			}
		}
		return output;
	};
}
function createTransformer(source) {
	return buildTransformer(analyseComplexValue(source));
}
/**
* Convert a parsed value to its zero equivalent, but preserve numbers
* that act as divisors in CSS calc() expressions.
*
* analyseComplexValue extracts numbers from CSS strings and puts the
* surrounding text into a `split` template array. For example:
*   "calc(var(--gap) / 5)"  →  values: [var(--gap), 5]
*                               split:  ["calc(", " / ", ")"]
*
* When building a zero-equivalent for animation, naively zeroing all
* numbers turns the divisor into 0 → "calc(var(--gap) / 0)" → NaN.
* We detect this by checking whether the text preceding a number
* (split[i]) ends with "/" — the CSS calc division operator.
*/
var convertToZero = (value, splitBefore) => {
	if (typeof value === "number") return splitBefore?.trim().endsWith("/") ? value : 0;
	return color.test(value) ? color.getAnimatableNone(value) : value;
};
function getAnimatableNone$1(v) {
	const info = analyseComplexValue(v);
	return buildTransformer(info)(info.values.map((value, i) => convertToZero(value, info.split[i])));
}
var complex = {
	test,
	parse: parseComplexValue,
	createTransformer,
	getAnimatableNone: getAnimatableNone$1
};
// node_modules/motion-dom/dist/es/value/types/color/hsla-to-rgba.mjs
function hueToRgb(p, q, t) {
	if (t < 0) t += 1;
	if (t > 1) t -= 1;
	if (t < 1 / 6) return p + (q - p) * 6 * t;
	if (t < .5) return q;
	if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
	return p;
}
function hslaToRgba({ hue, saturation, lightness, alpha }) {
	hue /= 360;
	saturation /= 100;
	lightness /= 100;
	let red = 0;
	let green = 0;
	let blue = 0;
	if (!saturation) red = green = blue = lightness;
	else {
		const q = lightness < .5 ? lightness * (1 + saturation) : lightness + saturation - lightness * saturation;
		const p = 2 * lightness - q;
		red = hueToRgb(p, q, hue + 1 / 3);
		green = hueToRgb(p, q, hue);
		blue = hueToRgb(p, q, hue - 1 / 3);
	}
	return {
		red: Math.round(red * 255),
		green: Math.round(green * 255),
		blue: Math.round(blue * 255),
		alpha
	};
}
// node_modules/motion-dom/dist/es/utils/mix/immediate.mjs
function mixImmediate(a, b) {
	return (p) => p > 0 ? b : a;
}
// node_modules/motion-dom/dist/es/utils/mix/number.mjs
var mixNumber = (from, to, progress) => {
	return from + (to - from) * progress;
};
var createNumberMixer = (from, to) => (p) => mixNumber(from, to, p);
// node_modules/motion-dom/dist/es/utils/mix/color.mjs
var mixLinearColor = (from, to, v) => {
	const fromExpo = from * from;
	const expo = v * (to * to - fromExpo) + fromExpo;
	return expo < 0 ? 0 : Math.sqrt(expo);
};
var colorTypes = [
	hex,
	rgba,
	hsla
];
var getColorType = (v) => colorTypes.find((type) => type.test(v));
function asRGBA(color) {
	const type = getColorType(color);
	if (!type) return false;
	let model = type.parse(color);
	if (type === hsla) model = hslaToRgba(model);
	return model;
}
var mixColor = (from, to) => {
	const fromRGBA = asRGBA(from);
	const toRGBA = asRGBA(to);
	if (!fromRGBA || !toRGBA) return mixImmediate(from, to);
	const blended = { ...fromRGBA };
	return (v) => {
		blended.red = mixLinearColor(fromRGBA.red, toRGBA.red, v);
		blended.green = mixLinearColor(fromRGBA.green, toRGBA.green, v);
		blended.blue = mixLinearColor(fromRGBA.blue, toRGBA.blue, v);
		blended.alpha = mixNumber(fromRGBA.alpha, toRGBA.alpha, v);
		return rgba.transform(blended);
	};
};
// node_modules/motion-dom/dist/es/utils/mix/visibility.mjs
var invisibleValues = /* @__PURE__ */ new Set(["none", "hidden"]);
/**
* Returns a function that, when provided a progress value between 0 and 1,
* will return the "none" or "hidden" string only when the progress is that of
* the origin or target.
*/
function mixVisibility(origin, target) {
	if (invisibleValues.has(origin)) return (p) => p <= 0 ? origin : target;
	else return (p) => p >= 1 ? target : origin;
}
// node_modules/motion-dom/dist/es/utils/mix/complex.mjs
function getMixer(a) {
	if (typeof a === "number") return createNumberMixer;
	else if (typeof a === "string") return isCSSVariableToken(a) ? mixImmediate : color.test(a) ? mixColor : mixComplex;
	else if (Array.isArray(a)) return mixArray;
	else if (typeof a === "object") return color.test(a) ? mixColor : mixObject;
	return mixImmediate;
}
function mixArray(a, b) {
	const output = [...a];
	const numValues = output.length;
	const blendValue = a.map((v, i) => getMixer(v)(v, b[i]));
	return (p) => {
		for (let i = 0; i < numValues; i++) output[i] = blendValue[i](p);
		return output;
	};
}
function mixObject(a, b) {
	const output = {
		...a,
		...b
	};
	const blendValue = {};
	for (const key in output) if (a[key] !== void 0 && b[key] !== void 0) blendValue[key] = getMixer(a[key])(a[key], b[key]);
	return (v) => {
		for (const key in blendValue) output[key] = blendValue[key](v);
		return output;
	};
}
function matchOrder(origin, target) {
	const orderedOrigin = [];
	const pointers = {
		color: 0,
		var: 0,
		number: 0
	};
	for (let i = 0; i < target.values.length; i++) {
		const type = target.types[i];
		const originIndex = origin.indexes[type][pointers[type]];
		const originValue = origin.values[originIndex] ?? 0;
		orderedOrigin[i] = originValue;
		pointers[type]++;
	}
	return orderedOrigin;
}
var mixComplex = (origin, target) => {
	const originStats = analyseComplexValue(origin);
	const targetStats = analyseComplexValue(target);
	if (originStats.indexes.var.length === targetStats.indexes.var.length && originStats.indexes.color.length === targetStats.indexes.color.length && originStats.indexes.number.length >= targetStats.indexes.number.length) {
		if (invisibleValues.has(origin) && !targetStats.values.length || invisibleValues.has(target) && !originStats.values.length) return mixVisibility(origin, target);
		return pipe(mixArray(matchOrder(originStats, targetStats), targetStats.values), buildTransformer(targetStats));
	} else return mixImmediate(origin, target);
};
// node_modules/motion-dom/dist/es/utils/mix/index.mjs
/**
* A single number with an optional unit, e.g. "50%", "-10px", ".5em".
* Exponents don't match, so they fall through to the complex mixer.
*/
var unitValue = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
/**
* Most CSS values Motion mixes are a single number with a unit. Mixing
* these directly produces the same output as the complex mixer
* ("25%", "0.33333px") without tokenising both strings.
*/
function mixUnit(from, to) {
	const a = unitValue.exec(from);
	if (!a) return;
	const b = unitValue.exec(to);
	if (!b || a[2] !== b[2]) return;
	const unit = a[2];
	const origin = parseFloat(a[1]);
	const target = parseFloat(b[1]);
	return (p) => sanitize(mixNumber(origin, target, p)) + unit;
}
function mix(from, to, p) {
	if (typeof from === "number" && typeof to === "number" && typeof p === "number") return mixNumber(from, to, p);
	if (typeof from === "string" && typeof to === "string") {
		const mixer = mixUnit(from, to);
		if (mixer) return mixer;
	}
	return getMixer(from)(from, to);
}
// node_modules/motion-dom/dist/es/utils/interpolate.mjs
function createMixers(output, ease, customMixer) {
	const mixers = [];
	const mixerFactory = MotionGlobalConfig.mix || mix;
	const numMixers = output.length - 1;
	for (let i = 0; i < numMixers; i++) {
		let mixer = customMixer?.(output[i], output[i + 1]) || mixerFactory(output[i], output[i + 1]);
		if (ease) mixer = pipe(Array.isArray(ease) ? ease[i] || noop : ease, mixer);
		mixers.push(mixer);
	}
	return mixers;
}
/**
* Create a function that maps from a numerical input array to a generic output array.
*
* Accepts:
*   - Numbers
*   - Colors (hex, hsl, hsla, rgb, rgba)
*   - Complex (combinations of one or more numbers or strings)
*
* ```jsx
* const mixColor = interpolate([0, 1], ['#fff', '#000'])
*
* mixColor(0.5) // 'rgba(128, 128, 128, 1)'
* ```
*
* TODO Revisit this approach once we've moved to data models for values,
* probably not needed to pregenerate mixer functions.
*
* @public
*/
function interpolate(input, output, { clamp: isClamp = true, ease, mixer } = {}) {
	const inputLength = input.length;
	/**
	* If we're only provided a single input, we can just make a function
	* that returns the output.
	*/
	if (inputLength === 1) return () => output[0];
	if (inputLength === 2 && output[0] === output[1]) return () => output[1];
	const isZeroDeltaRange = input[0] === input[1];
	if (input[0] > input[inputLength - 1]) {
		input = [...input].reverse();
		output = [...output].reverse();
	}
	const mixers = createMixers(output, ease, mixer);
	const numMixers = mixers.length;
	const interpolator = (v) => {
		if (isZeroDeltaRange && v < input[0]) return output[0];
		let i = 0;
		if (numMixers > 1) {
			for (; i < input.length - 2; i++) if (v < input[i + 1]) break;
		}
		const progressInRange = /* @__PURE__ */ progress(input[i], input[i + 1], v);
		return mixers[i](progressInRange);
	};
	return isClamp ? (v) => interpolator(clamp(input[0], input[inputLength - 1], v)) : interpolator;
}
// node_modules/motion-dom/dist/es/animation/keyframes/offsets/default.mjs
function defaultOffset$1(arr) {
	const offset = [0];
	const remaining = arr.length - 1;
	/**
	* The same offsets as fillOffset(offset, remaining) makes from [0].
	*/
	for (let i = 1; i <= remaining; i++) offset.push(i / remaining);
	return offset;
}
// node_modules/motion-dom/dist/es/animation/keyframes/offsets/time.mjs
function convertOffsetToTimes(offset, duration) {
	return offset.map((o) => o * duration);
}
// node_modules/motion-dom/dist/es/animation/generators/keyframes.mjs
function defaultEasing(values, easing) {
	return values.map(() => easing || easeInOut).splice(0, values.length - 1);
}
function keyframes(options) {
	return createKeyframes(options, mix, interpolate);
}
/**
* Followers give us exactly two numbers. Supplying just a numeric mixer
* keeps the CSS mixers and multi-segment interpolation out of their bundle.
*/
function createKeyframes({ duration = 300, keyframes: keyframeValues, times, ease = "easeInOut", mixer: transitionMixer }, createMixer, interpolateValues) {
	/**
	* A mixer only blends values that aren't numbers. Numbers blend as
	* usual, as they do in springs, and so do the progress animations
	* behind layout and path animations, which take the same transition.
	*/
	const customMixer = typeof keyframeValues[0] === "number" ? void 0 : transitionMixer;
	/**
	* Easing functions can be externally defined as strings. Here we convert them
	* into actual functions.
	*/
	const easingFunctions = /* @__PURE__ */ isEasingArray(ease) ? ease.map(easingDefinitionToFunction) : easingDefinitionToFunction(ease) || easeInOut;
	/**
	* This is the Iterator-spec return value. We ensure it's mutable rather than using a generator
	* to reduce GC during animation.
	*/
	const state = {
		done: false,
		value: keyframeValues[0]
	};
	/**
	* Two keyframes, or keyframes that hold, move once, then hold, as each
	* value of a sequence does, ease and mix only the pair that moves.
	*/
	let span = interpolateValues ? -1 : 0;
	if (interpolateValues && !customMixer) {
		for (let i = 1; i < keyframeValues.length; i++) if (keyframeValues[i] !== keyframeValues[i - 1]) {
			if (span >= 0) {
				span = -2;
				break;
			}
			span = i - 1;
		}
	}
	/**
	* Only use the provided offsets if they're the correct length
	* TODO Maybe we should warn here if there's a length mismatch
	*/
	const offsets = times && times.length === keyframeValues.length ? times : defaultOffset$1(keyframeValues);
	if (span >= 0 || !interpolateValues) {
		const from = offsets[span] * duration;
		const to = offsets[span + 1] * duration;
		const origin = keyframeValues[span];
		const target = keyframeValues[span + 1];
		const ease = Array.isArray(easingFunctions) ? easingFunctions[span] : easingFunctions;
		const mixer = (MotionGlobalConfig.mix || createMixer)(origin, target);
		const last = keyframeValues.length - 2;
		return {
			calculatedDuration: duration,
			next: (t) => {
				/**
				* Held keyframes either side of the move are mixed as
				* interpolate() mixes them, so colours keep its format.
				*/
				state.value = span && t < from ? mixer(0) : span < last && (t >= to || !duration) ? typeof target === "number" ? target : mixer(1) : mixer(ease(t >= to || !duration ? 1 : t <= from ? 0 : (t - from) / (to - from)));
				state.done = t >= duration;
				return state;
			}
		};
	}
	const mapTimeToKeyframe = interpolateValues(convertOffsetToTimes(offsets, duration), keyframeValues, {
		ease: Array.isArray(easingFunctions) ? easingFunctions : defaultEasing(keyframeValues, easingFunctions),
		mixer: customMixer
	});
	return {
		calculatedDuration: duration,
		next: (t) => {
			state.value = mapTimeToKeyframe(t);
			state.done = t >= duration;
			return state;
		}
	};
}
// node_modules/motion-dom/dist/es/animation/utils/replace-transition-type.mjs
var transitionTypeMap = {
	decay: inertia,
	inertia,
	spring
};
function replaceTransitionType(transition, tween) {
	const { type } = transition;
	if (typeof type === "string") transition.type = type === "tween" || type === "keyframes" ? tween : transitionTypeMap[type];
}
// node_modules/motion-dom/dist/es/animation/track.mjs
function initTrack(track, 
/**
* Whether a tween's generator can wait until it's first sampled, as
* when WAAPI plays it. Its durations are its options'.
*/
isLazy) {
	const { options } = track;
	replaceTransitionType(options, keyframes);
	const { type, repeat = 0, repeatDelay = 0, repeatType, velocity = 0 } = options;
	let { keyframes: keyframes$1 } = options;
	const generatorFactory = type || keyframes;
	if (isLazy && generatorFactory === keyframes && repeatType !== "mirror") {
		setDurations(track, options.duration ?? 300, repeat, repeatDelay);
		track.generator = void 0;
		track.mixKeyframes = void 0;
		return;
	}
	/**
	* This runs again when a spring is flattened to attach it to a
	* timeline, and the keyframes generator blends values itself.
	*/
	track.mixKeyframes = void 0;
	if (generatorFactory !== keyframes && typeof keyframes$1[0] !== "number") {
		const mixer = options.mixer?.(keyframes$1[0], keyframes$1[1]) || mix(keyframes$1[0], keyframes$1[1]);
		track.mixKeyframes = (t) => mixer(t / 100);
		keyframes$1 = [0, 100];
	}
	const generator = generatorFactory(keyframes$1 === options.keyframes ? options : {
		...options,
		keyframes: keyframes$1
	});
	/**
	* A mirror repeat ping pongs between this generator and one that
	* outputs the mirrored (not reversed) animation.
	*/
	if (repeatType === "mirror") track.mirroredGenerator = generatorFactory({
		...options,
		keyframes: [...keyframes$1].reverse(),
		velocity: -velocity
	});
	/**
	* A generator without a duration (a spring with repeats) has one
	* worked out here and cached on it.
	*/
	if (generator.calculatedDuration === null) generator.calculatedDuration = calcGeneratorDuration(generator);
	setDurations(track, generator.calculatedDuration, repeat, repeatDelay);
	track.generator = generator;
}
function setDurations(track, calculatedDuration, repeat, repeatDelay) {
	track.calculatedDuration = calculatedDuration;
	track.resolvedDuration = calculatedDuration + repeatDelay;
	track.totalDuration = track.resolvedDuration * (repeat + 1) - repeatDelay;
}
/**
* The track's state `currentTime` ms after its delay.
*/
function generateTrack(track, currentTime, isInDelayPhase) {
	const { generator, totalDuration, mixKeyframes, mirroredGenerator, resolvedDuration } = track;
	const { keyframes, repeat, repeatType, repeatDelay } = track.options;
	if (isInDelayPhase) {
		const state = track.delayState || (track.delayState = {
			done: false,
			value: void 0
		});
		state.value = keyframes[0];
		return state;
	}
	let elapsed = currentTime;
	let frameGenerator = generator;
	if (repeat) {
		/**
		* Progress through all iterations, so 2.5 is midway through the
		* third.
		*/
		const progress = Math.min(currentTime, totalDuration) / resolvedDuration;
		let currentIteration = Math.floor(progress);
		let iterationProgress = progress % 1;
		/**
		* If iteration progress is 1 we count that as the end
		* of the previous iteration.
		*/
		if (!iterationProgress && progress >= 1) iterationProgress = 1;
		iterationProgress === 1 && currentIteration--;
		currentIteration = Math.min(currentIteration, repeat + 1);
		if (currentIteration % 2) {
			if (repeatType === "reverse") {
				iterationProgress = 1 - iterationProgress;
				if (repeatDelay) iterationProgress -= repeatDelay / resolvedDuration;
			} else if (repeatType === "mirror") frameGenerator = mirroredGenerator;
		}
		elapsed = clamp(0, 1, iterationProgress) * resolvedDuration;
	}
	const state = frameGenerator.next(elapsed);
	if (mixKeyframes) state.value = mixKeyframes(state.value);
	return state;
}
// node_modules/motion-dom/dist/es/animation/utils/resolve-start-time.mjs
/**
* If an animation's keyframes resolve, or its first frame renders, more than
* this long after its start time, it starts from then instead. While we prefer
* to "start" an animation as soon as it's triggered, this avoids a visual jump
* into it after main thread work.
*
* Manual timing steps frames by however long it likes, so never lags.
*/
var MAX_START_DELAY = 40;
var resolveStartTime = (startTime, now) => now - startTime > MAX_START_DELAY && !MotionGlobalConfig.useManualTiming ? now : startTime;
// node_modules/motion-dom/dist/es/animation/utils/notify-inspector.mjs
function baseRecord(kind, animation) {
	return {
		kind,
		animation,
		timestamp: time$1.now(),
		frameTimestamp: frameData.timestamp,
		frameIsProcessing: frameData.isProcessing
	};
}
/**
* Notify an optional inspector without adding a public Motion API.
*
* The record is a raw firehose: the live animation handle, the concrete
* animation's internal options object untouched (timing fields in
* internal milliseconds, name/keyframes/element/motionValue still
* attached), a timestamp and the raw frameloop state at notify time.
* All interpretation belongs to the consumer behind
* globalThis.__MOTION_INSPECT__.
*/
function notifyAnimationStart(animation, options, transition) {
	const notify = globalThis.__MOTION_INSPECT__;
	if (!notify) return;
	try {
		notify({
			...baseRecord("animation-start", animation),
			options: transition ? {
				...options,
				...transition
			} : options
		});
	} catch {}
}
// node_modules/motion-dom/dist/es/animation/utils/WithPromise.mjs
var WithPromise = class {
	constructor() {
		this.isResolved = false;
	}
	get finished() {
		return this._finished || (this._finished = this.isResolved ? Promise.resolve() : new Promise((resolve) => {
			this._resolve = resolve;
		}));
	}
	/** @internal */
	updateFinished() {
		this._finished = this._resolve = void 0;
		this.isResolved = false;
	}
	/** @internal */
	notifyFinished() {
		this.isResolved = true;
		this._resolve?.();
	}
	/**
	* Allows the animation to be awaited.
	*
	* @deprecated Use `finished` instead.
	*/
	then(onResolve, onReject) {
		return this.finished.then(onResolve, onReject);
	}
};
// node_modules/motion-dom/dist/es/animation/waapi/transforms/registry.mjs
var transformGroups = /* @__PURE__ */ new WeakMap();
/**
* Set to markRepaint when the first transform could be held, so a
* renderer can count repaints without importing the frame loop.
*/
var repaintHook = {};
// node_modules/motion-dom/dist/es/animation/waapi/transforms/groups.mjs
/**
* Those running on the compositor now, and how many. Layout animations
* share their layer budget with these.
*/
var accelerated = /* @__PURE__ */ new Set();
var setCompositorLayer = (layer, isLayer) => {
	isLayer ? accelerated.add(layer) : accelerated.delete(layer);
	accelerated.size;
};
var repainted = /* @__PURE__ */ new Map();
var repainting = /* @__PURE__ */ new Map();
var isMany = (elements) => elements.size >= 6;
var isHeavy = () => isMany(repainting) || isMany(repainted);
/**
* The transforms held on the main thread while too many elements repaint.
*/
var held = /* @__PURE__ */ new Set();
/**
* Held transforms are only smoother than the compositor's while the main
* thread gets to render them. So while too many elements repaint, the
* time between frames is compared with the shortest it has been, which is
* about a frame of the display, and the time the main thread was busy
* between frames is split in three: Motion's frame, the browser rendering
* it (a message posted from a frame is read once it has rendered), and
* the rest, which is other scripts. A timer that keeps being set finds
* the total, from how late it runs.
*
* If frames are long and other scripts are part of why, transforms are
* smoother on the compositor. If only rendering is slow, they stay: the
* main thread still renders elements that repaint together faster than
* the compositor does apart.
*/
var interval = 1e3 / 60;
var average = interval;
var others = 0;
var work = 0;
var lastTime = 0;
var frameEnd = 0;
var workTime = 0;
var busyTime = 0;
var probeTime = 0;
var port;
/**
* Requested after a frame, so it's the last callback of the next: any
* that run after Motion's are other scripts, not rendering.
*/
var endFrame = () => frameEnd = performance.now();
var probeDelay = 4;
var probe = () => {
	const now = performance.now();
	/**
	* Frames stop in a hidden tab, and timers run late there whatever
	* the main thread does.
	*/
	if (!lastTime || now - frameEnd > 500) return probeTime = 0;
	busyTime += Math.max(now - probeTime - probeDelay - 1, 0);
	probeTime = now;
	setTimeout(probe, probeDelay);
};
/**
* With up to this many elements repainting, a compositor keeps transforms
* at the display's rate, and no script can block it. So only more than
* this holds transforms on the main thread. A phone's compositor draws
* fewer than a computer's, and past `max` not at the display's rate at
* all.
*
* That's every transform, not only those of the elements that repaint. A
* layer that moves over an element makes the browser give that element a
* layer too, so one that repaints is rastered on its own again.
*/
var layerLimits = {
	computer: 2e3,
	touch: 100,
	max: 500
};
var touch;
var isTouch = () => typeof matchMedia !== "undefined" && (touch || (touch = matchMedia("(pointer:coarse)"))).matches;
var isOver = (limit) => Math.max(repainting.size, repainted.size) > limit;
var isOverLimit = () => isOver(isTouch() ? layerLimits.touch : layerLimits.computer);
/**
* The more of them a phone's compositor has to draw, the longer other
* scripts have to block the main thread before it's the faster of the
* two: past `max` more than a frame, and past twice that it never is.
*/
var isBlocked = (by) => average > interval * by && others > (isOver(layerLimits.max) && isTouch() ? isOver(layerLimits.max * 2) ? 1e400 : interval : Math.max(interval, work) / 4);
/**
* Whether transforms are on the compositor because the main thread is
* blocked, and how many frames it has to be free for before they return
* to it. That doubles each time they do, so work that comes and goes
* can't move them back and forth every second.
*/
var isAway = false;
var wait$1 = 0;
var calm = 0;
var calmFrames = 30;
var release$1 = (layer) => layer.schedule(true);
var move = (away) => {
	isAway = away;
	wait$1 = 12;
	calm = 0;
	if (away) {
		held.forEach(release$1);
		held.clear();
	} else accelerated.forEach(holdLayer);
};
var judge = () => {
	const { timestamp } = frameData;
	/**
	* A frame long after the last is the first since the tab was hidden.
	*/
	if (lastTime && timestamp - lastTime < 500) {
		average += (Math.min(timestamp - lastTime, 100) - average) * .1;
		others += (Math.max(busyTime - workTime, 0) - others) * .1;
		work += (workTime - work) * .1;
		interval = Math.max(4, Math.min(interval, average));
	}
	lastTime = timestamp;
	busyTime = 0;
	/**
	* Until the message is read, the frame's work is only Motion's.
	*/
	workTime = (frameEnd = performance.now()) - timestamp;
	if (!port && typeof MessageChannel !== "undefined" && typeof requestAnimationFrame !== "undefined") {
		const channel = new MessageChannel();
		port = channel.port2;
		channel.port1.onmessage = () => {
			workTime += performance.now() - frameEnd;
			requestAnimationFrame(endFrame);
		};
	}
	if (!probeTime) {
		probeTime = frameEnd;
		setTimeout(probe, probeDelay);
	}
	port?.postMessage(0);
	if (wait$1 && --wait$1) return;
	if (!isAway) isBlocked(1.25) ? move(true) : accelerated.forEach(holdLayer);
	else if (isBlocked(1.1)) calm = 0;
	else if (++calm >= calmFrames) {
		calmFrames *= 2;
		move(false);
	}
};
/**
* Whether a transform should stay on the main thread because too many
* elements repaint. It's told when they stop.
*/
var holdTransforms = (layer) => !!(repaintHook.mark = markRepaint) && isHeavy() && !isAway && isOverLimit() && !!held.add(layer);
var holdLayer = (layer) => layer.isScrolling || holdTransforms(layer) && layer.demote(true);
/**
* A transform that ended while it was held has nothing to return to the
* compositor. Forgotten, it doesn't keep its element for as long as the
* others repaint.
*/
var forgetLayer = (layer) => held.delete(layer);
var nextFrame = () => {
	repainted = repainting;
	repainting = /* @__PURE__ */ new Map();
	/**
	* A value that's still animating repaints its element again, if not
	* on this frame: a colour near its target is a new value only every
	* few frames. So its element still counts, rather than transforms
	* moving to the compositor and back between changes.
	*/
	repainted.forEach((value, element) => value?.animation?.state === "running" && repainting.set(element, value));
	/**
	* Transforms held on the main thread move back to the compositor when
	* the elements no longer repaint, or are no longer too many. Nothing
	* is measured until they are again.
	*/
	if (isHeavy() && isOverLimit()) judge();
	else {
		move(true);
		isAway = false;
		wait$1 = lastTime = others = work = 0;
		average = interval = 1e3 / 60;
		calmFrames = 30;
	}
	repainted.size ? frame.postRender(nextFrame) : lastTime = 0;
};
/**
* Note that an element repaints this frame, for a value if it's given.
*/
var markRepaint = (element, value) => {
	if (repainting.has(element)) {
		value && repainting.set(element, value);
		return;
	}
	repainting.size || frame.postRender(nextFrame);
	repainting.set(element, value);
};
// node_modules/motion-dom/dist/es/animation/MultiValueAnimation.mjs
/**
* One value of a MultiValueAnimation. It's the value's animation (what the motion value
* holds and stops) and keeps what it takes to sample the value at the
* animation's time. It has no clock of its own: a control of one value
* controls the shared animation.
*/
var ValueTrack = class extends WithPromise {
	constructor(parent, options, value, plan, 
	/** @internal */
	onDone) {
		super();
		this.parent = parent;
		this.options = options;
		this.value = value;
		this.plan = plan;
		this.onDone = onDone;
		this.name = options.name;
		this.calculatedDuration = this.resolvedDuration = this.totalDuration = 0;
		this.stop = () => stopTrack(this);
	}
	/**
	* Set the value, and call the transition's onUpdate.
	*/
	update(latest) {
		this.value.set(latest);
		this.plan.transition.onUpdate?.(latest);
	}
	/**
	* Keyframes are resolved: work out the generator and durations.
	*/
	init() {
		this.resolver = void 0;
		if (this.isStopped) return;
		this.isReady = true;
		/**
		* Before its type is replaced with its generator.
		*/
		if (this.composition) this.canAccelerate = this.composition.canAccelerate(this.options);
		initTrack(this, this.canAccelerate);
		this.parent.onTrackReady(this);
		this.composition && this.parent.state === "running" && joinTrack(this);
	}
	/**
	* Its time in ms, delay included: the shared clock's, or where a
	* native scroll timeline has it.
	*/
	at(timestamp) {
		return (this.scrollTimeline && this.group?.scrollTime(this)) ?? timeOf(this.parent, this, at(this.parent, timestamp));
	}
	sampleAt(timestamp, resolved) {
		return this.sampleTime(this.at(timestamp), resolved);
	}
	/**
	* Its value at a time in ms, delay included. Past its end that's its
	* final keyframe, unless `sampled`, which reads its generator there
	* too.
	*/
	sampleTime(t, resolved, sampled) {
		this.generator || initTrack(this);
		const { options, totalDuration } = this;
		t -= options.delay || 0;
		return !sampled && t >= totalDuration && options.type !== inertia ? getFinalKeyframe(options.keyframes, options, resolved ? void 0 : options.finalKeyframe) : generateTrack(this, Math.max(t, 0), t < 0).value;
	}
	/**
	* Whether its group runs it on the compositor.
	*/
	isAccelerated() {
		const { group } = this;
		return group && !group.isJS && this.canAccelerate && !this.isDone && group.tracks.has(this);
	}
	/**
	* A `transform` moves from WAAPI to the main thread, while too many
	* elements repaint.
	*/
	demote() {
		const { parent } = this;
		if (!this.native) return;
		release(parent, this);
		this.generator || initTrack(this);
		parent.state === "running" && parent.driver?.start();
	}
	/**
	* And back, from where the clock has it. One that follows a timeline
	* from the main thread stays there, as WAAPI would run it on a clock.
	*/
	schedule() {
		const { parent, pooled } = this;
		if (this.native || this.isDone || this.isStopped || parent.isStopped || parent.isCancelled || parent.unfollow || !pooled) return;
		try {
			const native = playPooled(this, ...pooled);
			native.playbackRate = parent.playbackSpeed;
			syncNative(parent, native);
		} catch {}
	}
	/**
	* Write where the compositor has it, and its velocity, to the value.
	*/
	sync() {
		setNow(this, (timestamp) => this.sampleAt(timestamp, true));
	}
	/**
	* What a group of animations holds for this value: the shared animation, while
	* the value plays in it.
	*/
	get grouped() {
		return this.parent;
	}
	/**
	* The value now, while WAAPI plays it and doesn't set it.
	*/
	liveValue() {
		return this.native && !this.isDone || this.isAccelerated() ? this.sampleAt(time$1.now()) : void 0;
	}
	get state() {
		return this.isDone ? "finished" : this.isStopped ? "idle" : this.parent.state;
	}
	get startTime() {
		return this.parent.startTime;
	}
	get speed() {
		return this.parent.playbackSpeed;
	}
	set speed(newSpeed) {
		this.parent.speed = newSpeed;
	}
	/**
	* Finish this value now, at its end, or played backwards, its start.
	* Inertia has no target to end at, only where it is by now.
	*/
	complete() {
		if (this.isDone) return;
		this.update(this.options.type === inertia ? this.sampleAt(time$1.now()) : endTrack(this));
		finishTrack(this);
	}
};
/**
* Join its element's transform group, which composes it from now.
*/
function joinTrack(track) {
	anchor(track.parent, time$1.now());
	const group = track.group = track.composition.join(track);
	group.isJS || group.schedule(false);
}
function finishTrack(track) {
	const { parent, group } = track;
	track.isDone || parent.numDone++;
	track.isDone = true;
	track.notifyFinished();
	track.onDone();
	track.pooled && forgetLayer(track);
	track.plan.transition.onComplete?.();
	group && !group.isFinishing && group.release(track);
	(track.native || group) && check(parent);
}
/**
* Its last keyframe, or played backwards, its first.
*/
function endTrack(track) {
	const { options } = track;
	return getFinalKeyframe(options.keyframes, options, options.finalKeyframe, track.parent.playbackSpeed);
}
function stopTrack(track) {
	if (track.isStopped) return;
	track.parent.state === "idle" || track.options.onStop?.();
	track.isStopped = true;
	track.resolver?.cancel();
	endValue(track);
	removeTrack(track.parent, track);
}
/**
* Many values animated on one clock, as one animate() call makes them.
* Time, speed and playback are kept once, and each frame is one loop over
* the values rather than one animation each.
*/
var MultiValueAnimation = class extends WithPromise {
	constructor(driver) {
		super();
		this.state = "idle";
		/**
		* Playback speed as a factor. 0 would be stopped, -1 reverse and 2 double speed.
		*/
		/** @internal */
		this.playbackSpeed = 1;
		this.tracks = [];
		this.startTime = this.holdTime = null;
		this.calculatedDuration = this.totalDuration = this.currentTime = this.numPending = this.numDone = this.numOut = 0;
		this.options = { driver };
		this.stop = () => this.stopAnimation();
	}
	updateTime(timestamp) {
		this.currentTime = this.holdTime ?? Math.round(timestamp - this.startTime) * this.playbackSpeed;
	}
	/**
	* Add a value. Its track joins the clock once init() is called with
	* its keyframes resolved.
	*/
	add(options, value, plan, onComplete) {
		const track = new ValueTrack(this, options, value, plan, onComplete);
		this.tracks.push(track);
		this.numPending++;
		return track;
	}
	onTrackReady(track, handle = track) {
		notifyAnimationStart(handle, track.options);
		this.numPending--;
		this.js?.start();
		const { calculatedDuration, totalDuration, options } = track;
		if (calculatedDuration > this.calculatedDuration) this.calculatedDuration = calculatedDuration;
		const end = totalDuration + (options.delay || 0);
		if (end > this.totalDuration) this.totalDuration = end;
	}
	/**
	* Start the clock, once every value is added.
	*/
	start() {
		run(this);
		this.options.autoplay === false ? hold(this) : regroup(this, false, true);
		natives(this, (native) => syncNative(this, native));
	}
	/**
	* Play a track on WAAPI, pooled with the animation's other WAAPI values:
	* the shared animation controls each one directly, with timing worked out once
	* for the plan.
	*/
	pool(track, element, timing) {
		/**
		* A `transform` makes a layer, as a group of transforms does, so
		* it follows the same rule while too many elements repaint.
		*/
		if (track.name === "transform" && !timing[0].pseudoElement) {
			track.pooled = [element, timing];
			if (holdTransforms(track)) return track.init();
		}
		track.resolver = void 0;
		/**
		* Values of an element that share timing, as one call's
		* compositor values do, play in one WAAPI animation, which costs
		* the browser half as much to start and run as one each. Each
		* starts at once: a value joins the one before it while that's
		* still to start.
		*/
		const key = poolKey(track, timing);
		let native;
		if (key && last?.[0] === this && last[1] === element && last[2] === key) {
			last[4][track.name] = track.options.keyframes;
			native = last[3];
			shares.set(native, (shares.get(native) || 1) + 1);
			native.effect.setKeyframes(last[4]);
			watch(track.native = native, track);
		} else {
			native = playPooled(track, element, timing);
			/**
			* Others can only join where its keyframes can be set: not
			* before Chrome 84.
			*/
			if (key && native.effect.setKeyframes) {
				last || queueMicrotask(() => last = void 0);
				last = [
					this,
					element,
					key,
					native,
					played
				];
			}
		}
		/**
		* Its generator is only made if it's read or interrupted.
		*/
		const { duration, iterations } = timing[0];
		track.calculatedDuration = track.resolvedDuration = duration;
		track.totalDuration = duration * iterations;
		track.isReady = true;
		this.onTrackReady(track);
		syncNative(this, native);
	}
	/**
	* Run the clock again, for values that move to the main thread.
	*/
	get js() {
		return this.isOffloaded ? this.driver : void 0;
	}
	tick(timestamp) {
		if (this.startTime === null) return void 0;
		anchor(this, timestamp);
		const { playbackSpeed: speed, holdTime, totalDuration, tracks } = this;
		if (speed) this.startTime = Math.min(this.startTime, speed > 0 ? timestamp : timestamp - totalDuration / speed);
		this.updateTime(timestamp);
		const clockTime = this.currentTime;
		const isForwards = speed >= 0;
		const isUnheld = holdTime === null;
		const isFinished = this.state === "finished" && isUnheld;
		const isRunning = this.state === "running" && isUnheld;
		const currentSpan = span(this);
		let numActive = this.numPending;
		let numOff = 0;
		let hasTime = false;
		for (let i = 0; i < tracks.length; i++) {
			const track = tracks[i];
			if (track.isDone || track.isStopped || !track.isReady) continue;
			const { options } = track;
			const delay = options.delay || 0;
			const trackDuration = track.totalDuration;
			const timeWithoutDelay = timeOf(this, track, clockTime, currentSpan) - (isForwards ? delay : -delay);
			const isInDelayPhase = isForwards ? timeWithoutDelay < 0 : timeWithoutDelay > trackDuration;
			const t = isFinished ? trackDuration : Math.max(timeWithoutDelay, 0);
			/**
			* The shared animation reports its first value's time. It's set before
			* any value updates, so a seek from an update stands.
			*/
			if (!hasTime) {
				hasTime = true;
				this.currentTime = t;
			}
			/**
			* WAAPI plays it, and finishes it.
			*/
			if (track.native || !isFinished && !this.isCancelling && track.isAccelerated()) {
				numActive++;
				numOff++;
				continue;
			}
			/**
			* A value waiting out its delay holds its first keyframe. Once
			* it's there, nothing changes until the delay ends, unless an
			* onUpdate or a passive effect wants every frame.
			*/
			if (isInDelayPhase && !isFinished && track.value.get?.() === options.keyframes[0] && !track.plan.transition.onUpdate && !track.value.passiveEffect) {
				numActive++;
				continue;
			}
			track.generator || initTrack(track);
			const state = generateTrack(track, t, isInDelayPhase);
			let { value } = state;
			const done = !isInDelayPhase && (isForwards ? track.calculatedDuration < 1e400 ? t >= trackDuration : state.done : t <= 0);
			const isTrackFinished = isFinished || isRunning && done;
			if (isTrackFinished && options.type !== inertia) value = endTrack(track);
			track.update(value);
			if (isTrackFinished) finishTrack(track);
			else numActive++;
		}
		if (this.numOut) {
			this.tracks = tracks.filter((track) => !track.isStopped);
			this.numOut = 0;
		}
		this.isOffloaded = numActive > 0 && numActive === numOff;
		if (!numActive && (isRunning || isFinished)) this.finish();
	}
	finish() {
		teardown(this, "finished");
		check(this);
	}
	stopAnimation() {
		/**
		* Values not yet set this frame are caught up to now.
		*/
		for (const track of this.tracks) track.isStopped || leave(this, track);
		this.isStopped = true;
		endValues(this);
		if (this.state !== "idle") {
			teardown(this);
			fire(this, "onStop");
		}
		leaveGroups(this);
	}
};
/**
* This animation's time, including delay, at a timestamp.
*/
function at(anim, timestamp) {
	return anim.holdTime ?? Math.round((timestamp - anim.startTime) * anim.playbackSpeed * 1e4) / 1e4;
}
/**
* Call a lifecycle callback of each value still in the animation.
*/
function fire(anim, key) {
	for (const track of anim.tracks) track.isStopped || track.options[key]?.();
}
/**
* The WAAPI animation values last started in this task, for others to
* join: [animation, element, key, native, its keyframes].
*/
var last;
var played;
/**
* What values must share to play in one WAAPI animation, or "" if it
* plays alone, as it starts at once: one the compositor can't run, which
* would hold the others on the main thread, one with keyframe offsets or
* easings, or one on a pseudo-element.
*/
var poolKey = ({ name, plan, options: { delay, times, keyframes } }, [timing, easing]) => name !== "transform" && name !== "opacity" || timing.pseudoElement || easing || times ? "" : [
	timing.duration,
	timing.easing,
	timing.iterations,
	timing.direction,
	delay,
	/**
	* Keyframe counts that differ would be spaced by the
	* browser over both, and a scroll timeline flattens the
	* easing of only some values.
	*/
	keyframes.length,
	plan.base.allowFlatten
] + "";
/**
* Shared values can replay or follow a timeline after watch() detaches.
* Keep their count off the browser animation across those transitions.
*/
var shares = /* @__PURE__ */ new WeakMap();
/**
* Make the WAAPI animation of a track.
*/
function playPooled(track, element, [timing, easing]) {
	const { name, keyframes, times, delay } = track.options;
	const frames = played = { [name]: keyframes };
	if (times) frames.offset = times;
	if (easing) frames.easing = easing;
	const native = animateStyle(element, frames, {
		...timing,
		delay
	});
	watch(track.native = native, track);
	return native;
}
/**
* Start a WAAPI animation from the animation's start time and state.
*/
function syncNative(anim, native) {
	if (anim.isCancelled) return native.cancel();
	if (anim.startTime === null) return;
	if (anim.state === "paused") {
		native.pause();
		native.currentTime = anim.holdTime ?? 0;
	} else {
		native.startTime = anchor(anim, time$1.now());
		/**
		* At a speed of 0 it's running, but held. A start time alone
		* would leave it at 0.
		*/
		anim.holdTime === null || (native.currentTime = anim.holdTime);
	}
}
/**
* A start time that was given is kept. One the animation picked may
* have been long ago by the time its keyframes resolve, or its first
* frame renders, so it starts from then instead. That's decided once,
* by whichever of WAAPI and the first tick needs it first, so the
* values WAAPI plays and the clock run from the same time.
*/
function anchor(anim, now) {
	if (anim.startTime === anim.pendingStartTime) anim.startTime = resolveStartTime(anim.startTime, now);
	anim.pendingStartTime = void 0;
	return anim.startTime;
}
/**
* Apply a control to the tracks on WAAPI. Those on a scroll timeline
* follow it, so only a cancel reaches them.
*/
function natives(anim, control, all) {
	for (const track of anim.tracks) {
		const { native } = track;
		native && !track.isStopped && (all || !track.isScrolling) && control(native, track);
	}
}
/**
* Set a track's value to where it is now, and its velocity per second,
* which is none while it's held.
*/
function setNow(track, sample) {
	const now = time$1.now();
	const { state, playbackSpeed } = track.parent;
	const current = sample(now);
	track.value.setWithVelocity(state === "running" && playbackSpeed ? sample(now - 10) : current, current, 10);
	return current;
}
/**
* A track's value at a timestamp, from the animation's time.
*/
var valueAt = (track, timestamp) => track.sampleTime(track.at(timestamp), false, true);
/**
* A track's time, delay included, at a time of the clock. Following a
* timeline from JS, the clock runs over the longest value, and each
* value spans the timeline, as an animation of its own would.
*/
function timeOf(anim, { calculatedDuration, options }, clockTime, currentSpan = span(anim)) {
	return currentSpan ? clockTime * (calculatedDuration + (options.delay || 0)) / currentSpan : clockTime;
}
/**
* The time the clock runs over while it follows a timeline from JS.
*/
function span(anim) {
	return anim.unfollow && /* @__PURE__ */ secondsToMilliseconds(anim.iterationDuration);
}
/**
* Take a track off WAAPI, leaving its value, with velocity, and the
* style where it was.
*/
function release(anim, track) {
	const native = track.native;
	const isPseudo = track.options.pseudoElement;
	track.native = void 0;
	watch(native, track, false);
	if (last?.[3] === native) last = void 0;
	/**
	* Values it shares the WAAPI animation with play on without it.
	*/
	const remaining = (shares.get(native) || 1) - 1;
	const isShared = remaining > 0;
	if (isShared) shares.set(native, remaining);
	isShared && native.effect.setKeyframes(native.effect.getKeyframes().map(({ [track.name]: _, ...keyframe }) => keyframe));
	if (!track.isDone && anim.startTime !== null) {
		const current = setNow(track, (timestamp) => valueAt(track, timestamp));
		isPseudo || commit(track, current);
	}
	isPseudo || isShared || native.cancel();
}
/**
* The shared animation is finished once every value still in it is.
* Its promise resolves then, unless a value was stopped, as with a
* group of animations.
*/
function check(anim) {
	if (anim.numDone < anim.tracks.length - anim.numOut) return;
	/**
	* WAAPI finished its last values before the animation's next frame.
	*/
	if (anim.startTime !== null) {
		anim.currentTime = anim.playbackSpeed < 0 ? 0 : anim.totalDuration;
		teardown(anim, "finished");
	}
	anim.isInterrupted || anim.notifyFinished();
}
/**
* Start, or resume, the clock.
*/
function run(anim) {
	const { driver = frameloopDriver, startTime } = anim.options;
	if (!anim.driver) anim.driver = driver((timestamp) => {
		anim.tick(timestamp);
		anim.isOffloaded && anim.driver?.stop();
	});
	fire(anim, "onPlay");
	const now = anim.driver.now();
	if (anim.state === "finished") {
		anim.updateFinished();
		anim.startTime = now + (anim.playbackSpeed < 0 ? anim.calculatedDuration : 0);
	} else if (anim.holdTime !== null) anim.startTime = now - anim.holdTime / (anim.playbackSpeed || 1);
	else if (!anim.startTime) anim.startTime = startTime ?? (anim.pendingStartTime = now);
	anim.holdTime = null;
	/**
	* Set playState to running only after we've used it in
	* the previous logic.
	*/
	anim.state = "running";
	anim.driver.start();
}
/**
* Hold the clock where it is.
*/
function hold(anim) {
	anim.state = "paused";
	anim.updateTime(time$1.now());
	anim.holdTime = anim.currentTime;
}
/**
* The transform groups of its values follow a change to its playback,
* which a seek may need them to rebuild for. Played, values that left
* their group join it again.
*/
function regroup(anim, isSeek, isPlay) {
	for (const track of anim.tracks) {
		const { group } = track;
		if (!track.composition || !track.isReady || track.isStopped || track.isDone || track.scrollTimeline) continue;
		isPlay ? joinTrack(track) : group && !group.isJS && group.schedule(false, isSeek);
	}
}
/**
* Stopped or cancelled, its values are no longer animating.
*/
function endValue(track) {
	const { value } = track;
	value.animation === track && (value.animation = void 0);
}
function endValues(anim) {
	anim.tracks.forEach(endValue);
}
function leaveGroups(anim) {
	for (const track of anim.tracks) track.group?.release(track);
}
function teardown(anim, nextState = "idle") {
	anim.state = nextState;
	anim.driver?.stop();
	anim.driver = void 0;
	anim.startTime = anim.holdTime = null;
}
/**
* Take a track off WAAPI, or the compositor, or catch it up, so its
* value is where it was stopped.
*/
function leave(anim, track) {
	track.pooled && forgetLayer(track);
	if (track.native) release(anim, track);
	else if (track.isAccelerated()) track.sync();
	else {
		const now = time$1.now();
		if (track.isReady && !track.isDone && anim.startTime !== null && track.value.updatedAt !== now) {
			/**
			* Marked as updated now, the value keeps its sample from the
			* previous frame, so the velocity an interrupting animation
			* inherits is measured from there, not from the part of a
			* frame since.
			*/
			track.value.updatedAt = now;
			track.update(valueAt(track, now));
		}
	}
}
/**
* A track stopped by another animation of its value. It's sampled
* now, so the value and its velocity are current.
*/
function removeTrack(anim, track) {
	leave(anim, track);
	track.group?.release(track);
	if (!track.isReady) anim.numPending--;
	if (track.isDone) {
		track.isDone = false;
		anim.numDone--;
	}
	anim.isInterrupted = true;
	anim.numOut++;
	if (anim.numOut === anim.tracks.length) teardown(anim);
}
/**
* A pooled WAAPI animation's finish: set its value and style to the end,
* as the animation's fill is removed.
*/
function onNativeFinish() {
	const tracks = this.tracks;
	watch(this);
	if (!tracks[0].options.pseudoElement) {
		for (const track of tracks) {
			const keyframe = endTrack(track);
			track.update(keyframe);
			commit(track, keyframe);
		}
		this.cancel();
	}
	/**
	* Not one that another's completion has since stopped.
	*/
	tracks.forEach((track) => track.isStopped || finishTrack(track));
}
/**
* Write a value as its element's inline style, unless the element has
* unmounted since.
*/
var commit = (track, value) => {
	const element = track.value.owner.current;
	element && setStyle(element, track.name, value);
};
/**
* A pooled WAAPI animation points at the tracks it plays only while they
* can finish with it: watch(native, track) adds one, watch(native, track,
* false) takes one out and watch(native) all of them. WebKit never
* collects an animation once it has run, nor anything it references
* (#4034), so it's left pointing at nothing.
*/
function watch(native, track, isOn = true) {
	let tracks = native.tracks || [];
	for (const other of track ? [track] : tracks) other.pooled && setCompositorLayer(other, !!track && isOn);
	tracks = track ? tracks.filter((other) => other !== track).concat(isOn ? track : []) : [];
	native.tracks = tracks.length ? tracks : void 0;
	native.onfinish = tracks.length ? onNativeFinish : null;
}
// node_modules/motion-dom/dist/es/utils/supports/flags.mjs
/**
* Add the ability for test suites to manually set support flags
* to better test more environments.
*/
var supportsFlags = {};
// node_modules/motion-dom/dist/es/utils/supports/memo.mjs
function memoSupports(callback, supportsFlag) {
	const memoized = /* @__PURE__ */ memo$1(callback);
	return () => supportsFlags[supportsFlag] ?? memoized();
}
// node_modules/motion-dom/dist/es/utils/supports/scroll-timeline.mjs
var supportsScrollTimeline = /* @__PURE__ */ memoSupports(() => window.ScrollTimeline !== void 0, "scrollTimeline");
var supportsViewTimeline = /* @__PURE__ */ memoSupports(() => window.ViewTimeline !== void 0, "viewTimeline");
// node_modules/motion-dom/dist/es/render/dom/parse-transform.mjs
var radToDeg = (rad) => rad * 180 / Math.PI;
var rotate = (v) => {
	return rebaseAngle(radToDeg(Math.atan2(v[1], v[0])));
};
var matrix2dParsers = {
	x: 4,
	y: 5,
	translateX: 4,
	translateY: 5,
	scaleX: 0,
	scaleY: 3,
	scaleZ: () => 1,
	scale: (v) => (Math.abs(v[0]) + Math.abs(v[3])) / 2,
	rotate,
	rotateZ: rotate,
	skewX: (v) => radToDeg(Math.atan(v[1])),
	skewY: (v) => radToDeg(Math.atan(v[2])),
	skew: (v) => (Math.abs(v[1]) + Math.abs(v[2])) / 2
};
var rebaseAngle = (angle) => {
	angle = angle % 360;
	if (angle < 0) angle += 360;
	return angle;
};
var rotateZ = rotate;
var scaleX = (v) => Math.hypot(v[0], v[1]);
var scaleY = (v) => Math.hypot(v[4], v[5]);
var matrix3dParsers = {
	x: 12,
	y: 13,
	z: 14,
	translateX: 12,
	translateY: 13,
	translateZ: 14,
	scaleX,
	scaleY,
	scaleZ: (v) => Math.hypot(v[8], v[9], v[10]),
	scale: (v) => (scaleX(v) + scaleY(v)) / 2,
	rotateX: (v) => rebaseAngle(radToDeg(Math.atan2(v[6], v[5]))),
	rotateY: (v) => rebaseAngle(radToDeg(Math.atan2(-v[2], v[0]))),
	rotateZ,
	rotate: rotateZ,
	skewX: (v) => radToDeg(Math.atan(v[4])),
	skewY: (v) => radToDeg(Math.atan(v[1])),
	skew: (v) => (Math.abs(v[1]) + Math.abs(v[4])) / 2
};
function defaultTransformValue(name) {
	return name.includes("scale") ? 1 : 0;
}
function parseValueFromTransform(transform, name) {
	if (!transform || transform === "none") return defaultTransformValue(name);
	const match = transform.match(/^matrix(3d)?\(([-\d.e\s,]+)\)$/u);
	if (!match) return defaultTransformValue(name);
	const valueParser = (match[1] ? matrix3dParsers : matrix2dParsers)[name];
	/**
	* parseFloat skips leading whitespace and stops at trailing whitespace.
	*/
	const values = match[2].split(",").map((v) => parseFloat(v));
	return typeof valueParser === "function" ? valueParser(values) : values[valueParser];
}
/**
* While keyframes are read as one batch, nothing writes styles, so an
* element's computed transform is read once for all of its values, rather
* than once for each.
*/
var isBatching = false;
var lastInstance;
var lastTransform;
function batchTransformReads(read) {
	isBatching = true;
	try {
		read();
	} finally {
		isBatching = false;
		lastInstance = lastTransform = void 0;
	}
}
var readTransformValue = (instance, name) => {
	if (!isBatching || instance !== lastInstance) {
		lastInstance = instance;
		lastTransform = getComputedStyle(instance).transform || "none";
	}
	return parseValueFromTransform(lastTransform, name);
};
// node_modules/motion-dom/dist/es/value/types/complex/filter.mjs
/**
* Properties that should default to 1 or 100%
*/
var maxDefaults = /* @__PURE__ */ new Set([
	"brightness",
	"contrast",
	"saturate",
	"opacity"
]);
function applyDefaultFilter(v) {
	const [name, value] = v.slice(0, -1).split("(");
	if (name === "drop-shadow") return v;
	const [number] = value.match(floatRegex) || [];
	if (!number) return v;
	const unit = value.replace(number, "");
	let defaultValue = maxDefaults.has(name) ? 1 : 0;
	if (number !== value) defaultValue *= 100;
	return name + "(" + defaultValue + unit + ")";
}
var functionRegex = /\b([a-z-]*)\(.*?\)/gu;
var filter = /* @__PURE__ */ Object.assign({}, complex, { getAnimatableNone: (v) => {
	const functions = v.match(functionRegex);
	return functions ? functions.map(applyDefaultFilter).join(" ") : v;
} });
// node_modules/motion-dom/dist/es/value/types/complex/mask.mjs
var mask = /* @__PURE__ */ Object.assign({}, complex, { getAnimatableNone: (v) => {
	const parsed = complex.parse(v);
	return complex.createTransformer(v)(parsed.map((v) => typeof v === "number" ? 0 : typeof v === "object" ? {
		...v,
		alpha: 1
	} : v));
} });
// node_modules/motion-dom/dist/es/value/types/utils/animatable-none.mjs
/**
* The last call and its result. animate() on many elements asks for the
* same none for each one, and parsing the value is the slow part.
*/
var lastKey;
var lastValue;
var lastNone;
function getAnimatableNone(key, value) {
	if (key === lastKey && value === lastValue) return lastNone;
	/**
	* Only filter and mask have their own animatable none. Every other
	* value, colors included, uses the complex one.
	*/
	lastNone = (key === "filter" || key === "WebkitFilter" ? filter : key === "mask" || key === "WebkitMask" ? mask : complex).getAnimatableNone(value);
	lastKey = key;
	lastValue = value;
	return lastNone;
}
// node_modules/motion-dom/dist/es/animation/keyframes/utils/fill-wildcards.mjs
function fillWildcards(keyframes) {
	for (let i = 1; i < keyframes.length; i++) keyframes[i] ?? (keyframes[i] = keyframes[i - 1]);
}
// node_modules/motion-dom/dist/es/render/utils/keys-transform.mjs
/**
* Generate a list of every possible transform key.
*/
var transformPropOrder = [
	"transformPerspective",
	"x",
	"y",
	"z",
	"translateX",
	"translateY",
	"translateZ",
	"scale",
	"scaleX",
	"scaleY",
	"scaleZ",
	"rotate",
	"rotateX",
	"rotateY",
	"rotateZ",
	"skew",
	"skewX",
	"skewY"
];
/**
* A quick lookup for transform props.
*
* `pathRotation` is a transform for routing purposes (skipped from raw
* style application, wired to the transform composite, flags transform
* dirty) but is intentionally NOT in `transformPropOrder` — it is
* composed onto `rotate` at the build sites, not serialized in its own
* slot, and must stay out of the order-array consumers (parse-transform,
* unit-conversion, keys-position).
*/
var transformProps = /*@__PURE__*/ (() => /* @__PURE__ */ new Set([...transformPropOrder, "pathRotation"]))();
// node_modules/motion-dom/dist/es/animation/keyframes/utils/unit-conversion.mjs
var isNumOrPxType = (v) => v === number || v === px;
var transformKeys = /* @__PURE__ */ new Set([
	"x",
	"y",
	"z"
]);
var nonTranslationalTransformKeys = /* @__PURE__ */ transformPropOrder.filter((key) => !transformKeys.has(key));
/**
* Reset any bounding box-changing transforms so the element can be
* measured. Returns the values to restore. Values already at their
* default don't change the box, so they're left alone: an element with
* only `rotate: 0` doesn't need to be re-rendered before measuring.
*/
function removeNonTranslationalTransform(visualElement) {
	const removedTransforms = [];
	nonTranslationalTransformKeys.forEach((key) => {
		const value = visualElement.getValue(key);
		if (value !== void 0) {
			const current = value.get();
			const reset = defaultTransformValue(key);
			if (current === reset) return;
			removedTransforms.push([key, current]);
			value.set(reset);
		}
	});
	return removedTransforms;
}
/**
* Values that can only be measured from the bounding box. Elements with
* these values need bounding box-changing transforms removed first.
*/
var boxDependentValues = /* @__PURE__ */ new Set(["bottom", "right"]);
/**
* Computed width/height is already in pixels and unaffected by
* transforms. It's "auto" for elements without a layout box (e.g. inline),
* in which case we fall back to measuring the bounding box.
*/
function measureDimension(computed, measureBox, axis, paddingStart, paddingEnd, boxSizing) {
	const px = parseFloat(computed);
	if (!isNaN(px)) return px;
	const { min, max } = measureBox()[axis];
	const size = max - min;
	return boxSizing === "border-box" ? size : size - parseFloat(paddingStart) - parseFloat(paddingEnd);
}
var transformX = ({ transform }) => parseValueFromTransform(transform, "x");
var transformY = ({ transform }) => parseValueFromTransform(transform, "y");
var positionalValues = {
	width: ({ width, paddingLeft = "0", paddingRight = "0", boxSizing }, measureBox) => measureDimension(width, measureBox, "x", paddingLeft, paddingRight, boxSizing),
	height: ({ height, paddingTop = "0", paddingBottom = "0", boxSizing }, measureBox) => measureDimension(height, measureBox, "y", paddingTop, paddingBottom, boxSizing),
	top: ({ top }) => parseFloat(top),
	left: ({ left }) => parseFloat(left),
	bottom: ({ top }, measureBox) => {
		const { y } = measureBox();
		return parseFloat(top) + (y.max - y.min);
	},
	right: ({ left }, measureBox) => {
		const { x } = measureBox();
		return parseFloat(left) + (x.max - x.min);
	},
	x: transformX,
	y: transformY,
	translateX: transformX,
	translateY: transformY
};
// node_modules/motion-dom/dist/es/animation/keyframes/KeyframesResolver.mjs
var toResolve = /* @__PURE__ */ new Set();
var isScheduled = false;
var anyNeedsMeasurement = false;
var isForced = false;
function measureAllKeyframes() {
	if (anyNeedsMeasurement) {
		const resolversToMeasure = [];
		const elementsToMeasure = /* @__PURE__ */ new Set();
		const elementsToUntransform = /* @__PURE__ */ new Set();
		toResolve.forEach((resolver) => {
			if (!resolver.needsMeasurement) return;
			resolversToMeasure.push(resolver);
			elementsToMeasure.add(resolver.element);
			if (boxDependentValues.has(resolver.name)) elementsToUntransform.add(resolver.element);
		});
		const transformsToRestore = /* @__PURE__ */ new Map();
		/**
		* Write pass
		* Values measured from the bounding box need bounding box-changing
		* transforms removed first. Values read from computed style don't.
		*/
		elementsToUntransform.forEach((element) => {
			const removedTransforms = removeNonTranslationalTransform(element);
			if (!removedTransforms.length) return;
			transformsToRestore.set(element, removedTransforms);
			element.render();
		});
		resolversToMeasure.forEach((resolver) => resolver.measureInitialState());
		elementsToMeasure.forEach((element) => {
			element.render();
			const restore = transformsToRestore.get(element);
			if (restore) restore.forEach(([key, value]) => {
				element.getValue(key)?.set(value);
			});
		});
		resolversToMeasure.forEach((resolver) => resolver.measureEndState());
		resolversToMeasure.forEach((resolver) => {
			if (resolver.suspendedScrollY !== void 0) window.scrollTo(0, resolver.suspendedScrollY);
		});
	}
	anyNeedsMeasurement = false;
	isScheduled = false;
	toResolve.forEach((resolver) => resolver.complete(isForced));
	toResolve.clear();
}
function readAllKeyframes() {
	batchTransformReads(() => toResolve.forEach((resolver) => {
		resolver.readKeyframes();
		if (resolver.needsMeasurement) anyNeedsMeasurement = true;
	}));
}
/**
* Normalise a value read from the subject into an animation origin: a
* number read as a string ("0", "200") becomes a number, and a value
* that isn't animatable (e.g. "none") but whose target is becomes an
* animatable zero in the shape of the target.
*/
function readOrigin(value, name, target) {
	if (typeof value === "string") {
		if (isNumericalString(value) || isZeroValueString(value)) return parseFloat(value);
		else if (!complex.test(value) && complex.test(target)) return getAnimatableNone(name, target);
	}
	return value ?? void 0;
}
/**
* Give a value its origin without telling its subscribers, so nothing
* is written. The node that renders it still learns of it, as it
* writes a shared style like `transform` from every key's latest value.
*/
function setOrigin(motionValue, origin, element, name) {
	motionValue.setCurrent(origin);
	if (name && element?.latestValues) element.latestValues[name] = origin;
}
var KeyframeResolver = class {
	constructor(unresolvedKeyframes, onComplete, name, motionValue, element, isAsync = false) {
		this.state = "pending";
		/**
		* Track whether this resolver needs to perform a measurement
		* to resolve its keyframes.
		*/
		this.needsMeasurement = false;
		this.unresolvedKeyframes = [...unresolvedKeyframes];
		this.onComplete = onComplete;
		this.name = name;
		this.motionValue = motionValue;
		this.element = element;
		this.isAsync = isAsync;
	}
	scheduleResolve() {
		this.state = "scheduled";
		if (this.isAsync) {
			toResolve.add(this);
			if (!isScheduled) {
				isScheduled = true;
				frame.read(readAllKeyframes);
				frame.resolveKeyframes(measureAllKeyframes);
			}
		} else {
			this.readKeyframes();
			this.complete();
		}
	}
	readKeyframes() {
		const { unresolvedKeyframes, name, element, motionValue } = this;
		if (unresolvedKeyframes[0] === null) {
			const currentValue = motionValue?.get();
			const finalKeyframe = unresolvedKeyframes[unresolvedKeyframes.length - 1];
			if (currentValue !== void 0) unresolvedKeyframes[0] = currentValue;
			else if (element && name) {
				const valueAsRead = readOrigin(element.readValue(name, finalKeyframe), name, finalKeyframe);
				if (valueAsRead !== void 0) unresolvedKeyframes[0] = valueAsRead;
			}
			if (unresolvedKeyframes[0] === void 0) unresolvedKeyframes[0] = finalKeyframe;
			/**
			* A value made ahead of this read starts where the subject
			* already is, so it isn't written back to it. Writing a style
			* changes the style attribute, which on a page with rules
			* that match on it makes the browser restyle the element and
			* everything inside it.
			*
			* A value that never leaves its origin is written now, as no
			* later change would write it, and what was read isn't always
			* what the subject shows (originX reads as 0 with no
			* transform-origin set).
			*/
			if (motionValue && currentValue === void 0) {
				const origin = unresolvedKeyframes[0];
				unresolvedKeyframes.some((keyframe) => keyframe !== null && keyframe !== origin) ? setOrigin(motionValue, origin, element, name) : motionValue.set(origin);
			}
		}
		fillWildcards(unresolvedKeyframes);
	}
	measureInitialState() {}
	measureEndState() {}
	complete(isForcedComplete = false) {
		this.state = "complete";
		this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, isForcedComplete);
		toResolve.delete(this);
	}
	cancel() {
		if (this.state === "scheduled") {
			toResolve.delete(this);
			this.state = "pending";
		}
	}
	resume() {
		if (this.state === "pending") this.scheduleResolve();
	}
};
// node_modules/motion-dom/dist/es/value/types/utils/get-as-type.mjs
/**
* Provided a value and a ValueType, returns the value as that value type.
*/
var getValueAsType = (value, type) => {
	return type && typeof value === "number" ? type.transform(value) : value;
};
// node_modules/motion-dom/dist/es/value/types/int.mjs
var int = {
	test: (v) => typeof v === "number",
	parse: parseFloat,
	transform: Math.round
};
// node_modules/motion-dom/dist/es/value/types/maps/transform.mjs
var transformValueTypes = {
	rotate: degrees,
	/**
	* Internal channel for `transition.path` orientToPath. Composed onto
	* `rotate` at the transform-build sites so the user's `rotate` is
	* never read or overwritten. Not part of `transformPropOrder`.
	*/
	pathRotation: degrees,
	rotateX: degrees,
	rotateY: degrees,
	rotateZ: degrees,
	scale,
	scaleX: scale,
	scaleY: scale,
	scaleZ: scale,
	skew: degrees,
	skewX: degrees,
	skewY: degrees,
	distance: px,
	translateX: px,
	translateY: px,
	translateZ: px,
	x: px,
	y: px,
	z: px,
	perspective: px,
	transformPerspective: px,
	opacity: alpha,
	originX: progressPercentage,
	originY: progressPercentage,
	originZ: px
};
// node_modules/motion-dom/dist/es/value/types/maps/number.mjs
var numberValueTypes = /* @__PURE__ */ Object.assign({
	borderWidth: px,
	borderTopWidth: px,
	borderRightWidth: px,
	borderBottomWidth: px,
	borderLeftWidth: px,
	borderRadius: px,
	borderTopLeftRadius: px,
	borderTopRightRadius: px,
	borderBottomRightRadius: px,
	borderBottomLeftRadius: px,
	width: px,
	maxWidth: px,
	height: px,
	maxHeight: px,
	top: px,
	right: px,
	bottom: px,
	left: px,
	inset: px,
	insetBlock: px,
	insetBlockStart: px,
	insetBlockEnd: px,
	insetInline: px,
	insetInlineStart: px,
	insetInlineEnd: px,
	padding: px,
	paddingTop: px,
	paddingRight: px,
	paddingBottom: px,
	paddingLeft: px,
	paddingBlock: px,
	paddingBlockStart: px,
	paddingBlockEnd: px,
	paddingInline: px,
	paddingInlineStart: px,
	paddingInlineEnd: px,
	margin: px,
	marginTop: px,
	marginRight: px,
	marginBottom: px,
	marginLeft: px,
	marginBlock: px,
	marginBlockStart: px,
	marginBlockEnd: px,
	marginInline: px,
	marginInlineStart: px,
	marginInlineEnd: px,
	fontSize: px,
	backgroundPositionX: px,
	backgroundPositionY: px
}, transformValueTypes, {
	zIndex: int,
	fillOpacity: alpha,
	strokeOpacity: alpha,
	numOctaves: int
});
// node_modules/motion-dom/dist/es/render/html/utils/build-transform.mjs
var translateAlias = {
	x: "translateX",
	y: "translateY",
	z: "translateZ",
	transformPerspective: "perspective"
};
/**
* Cache of `translateX(`-style openers so each transform function is a few
* string concatenations rather than a template.
*/
var openers = {};
/**
* A transform function, e.g. `translateX(10px)` for `x: 10`.
*/
var transformFunction = (key, value, valueAsType = getValueAsType(value, transformValueTypes[key])) => (openers[key] || (openers[key] = (translateAlias[key] || key) + "(")) + valueAsType + ")";
/**
* Whether a transform value is at its default, so can be left out.
*/
var isDefaultTransform = (key, value) => (typeof value === "number" ? value : parseFloat(value)) === (key.startsWith("scale") ? 1 : 0);
/**
* Build a CSS transform style from individual x/y/scale etc properties.
*
* This outputs with a default order of transforms/scales/rotations, this can be customised by
* providing a transformTemplate function.
*/
function buildTransform(latestValues, transform, transformTemplate, keys = transformPropOrder) {
	let transformString = "";
	/**
	* Loop over all possible transforms in order, adding the ones that
	* are present to the transform string.
	*/
	for (let i = 0; i < keys.length; i++) {
		const key = keys[i];
		const value = latestValues[key];
		if (value === void 0) continue;
		const valueAsType = transformTemplate && (transform[key] = getValueAsType(value, numberValueTypes[key]));
		if (!isDefaultTransform(key, value)) transformString += (transformString && " ") + transformFunction(key, value, valueAsType || void 0);
	}
	const pathRotation = latestValues.pathRotation;
	if (pathRotation) transformString += (transformString && " ") + transformFunction("rotate", pathRotation);
	return transformTemplate ? transformTemplate(transform, transformString) : transformString || "none";
}
// node_modules/motion-dom/dist/es/animation/waapi/easing/cubic-bezier.mjs
var cubicBezierAsString = ([a, b, c, d]) => `cubic-bezier(${a}, ${b}, ${c}, ${d})`;
// node_modules/motion-dom/dist/es/animation/waapi/easing/supported.mjs
var supportedWaapiEasing = {
	linear: "linear",
	ease: "ease",
	easeIn: "ease-in",
	easeOut: "ease-out",
	easeInOut: "ease-in-out",
	circIn: /*@__PURE__*/ cubicBezierAsString([
		0,
		.65,
		.55,
		1
	]),
	circOut: /*@__PURE__*/ cubicBezierAsString([
		.55,
		0,
		1,
		.45
	]),
	backIn: /*@__PURE__*/ cubicBezierAsString([
		.31,
		.01,
		.66,
		-.59
	]),
	backOut: /*@__PURE__*/ cubicBezierAsString([
		.33,
		1.53,
		.69,
		.99
	])
};
// node_modules/motion-dom/dist/es/animation/waapi/utils/accelerated-values.mjs
/**
* A list of values that can be hardware-accelerated.
*
* Colors aren't included: WAAPI mixes them in sRGB, but JS animations
* (and the sampler that estimates a WAAPI value on interrupt) mix them
* in linear color space, so interrupting one would visibly jump.
*/
var acceleratedValues = /* @__PURE__ */ new Set([
	"opacity",
	"clipPath",
	"filter",
	"transform"
]);
// node_modules/motion-dom/dist/es/animation/waapi/utils/is-browser-color.mjs
var browserColorFunctions = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
var hasBrowserOnlyColors = (keyframes) => keyframes.some((keyframe) => typeof keyframe === "string" && browserColorFunctions.test(keyframe));
// node_modules/motion-dom/dist/es/animation/waapi/utils/needs-mixer.mjs
/**
* Whether an animation needs its mixer, which WAAPI can't call. Numbers
* blend as usual, and an animation whose mixer declines every pair runs
* as it would without one.
*/
var needsMixer = ({ mixer, keyframes }) => mixer && typeof keyframes[0] !== "number" && keyframes.some((keyframe, i) => i && mixer(keyframes[i - 1], keyframe));
// node_modules/motion-dom/dist/es/animation/waapi/supports/waapi.mjs
var colorProperties = /* @__PURE__ */ new Set([
	"color",
	"backgroundColor",
	"outlineColor",
	"fill",
	"stroke",
	"borderColor",
	"borderTopColor",
	"borderRightColor",
	"borderBottomColor",
	"borderLeftColor"
]);
/**
* WAAPI runs on the browser's clock, so on a manual clock every animation
* runs in JS where processFrame can drive it. Set the flag before starting
* animations: running WAAPI animations stay on the browser's clock.
*/
var supportsWaapi = () => !MotionGlobalConfig.useManualTiming && Object.hasOwnProperty.call(Element.prototype, "animate");
function canAccelerateOptions(options, checkTransformTemplate) {
	const { onUpdate, transformTemplate } = options.motionValue.owner.getProps();
	return !onUpdate && !options.hasOnUpdate && (!checkTransformTemplate || !transformTemplate) && options.type !== "inertia" && !needsMixer(options);
}
function supportsBrowserAnimation(options) {
	const { motionValue, name, repeatDelay, repeatType, damping, keyframes } = options;
	const isAccelerated = Boolean(name && acceleratedValues.has(name));
	/**
	* Most values can't be accelerated at all, so check the name before
	* looking at the element or its props.
	*/
	if (!isAccelerated && !(name && colorProperties.has(name))) return false;
	const subject = motionValue?.owner?.current;
	/**
	* We use instanceof checks instead of isHTMLElement()/isSVGElement()
	* because we explicitly **don't** want elements in different timing
	* contexts (i.e. popups) to be accelerated, as it's not possible to sync
	* these animations properly with those driven from the main window
	* frameloop.
	*/
	if (!(subject instanceof HTMLElement) && !(subject instanceof SVGElement)) return false;
	return supportsWaapi() && 
	/**
	* Force WAAPI for color properties with browser-only color formats
	* (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
	*/
	(isAccelerated || hasBrowserOnlyColors(keyframes)) && !repeatDelay && repeatType !== "mirror" && damping !== 0 && canAccelerateOptions(options, name === "transform");
}
// node_modules/motion-dom/dist/es/utils/supports/linear-easing.mjs
var supportsLinearEasing = /*@__PURE__*/ memoSupports(() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch (e) {
		return false;
	}
	return true;
}, "linearEasing");
// node_modules/motion-dom/dist/es/animation/waapi/transforms/TransformAnimation.mjs
/**
* Does to a group's WAAPI animation what was done to its animations:
* a pause, a seek, a change of speed. Only an animation with controls
* can be, so `supportPlayback()` sets it, and a group rebuilds its WAAPI
* animation where it's not set.
*/
var groupSupport = {};
/**
* Sample at the interruption sampling rate, up to a cap for long
* animations.
*/
var maxSamples = 50;
/**
* One timer for every callback due at the same millisecond, as when many
* elements' animations end together. Returns a function that cancels it.
*/
var timers = /* @__PURE__ */ new Map();
var after = (at, now, callback) => {
	at = Math.ceil(at);
	let due = timers.get(at);
	if (!due) {
		const callbacks = due = /* @__PURE__ */ new Set();
		timers.set(at, due);
		setTimeout(() => {
			timers.delete(at);
			callbacks.forEach((callback) => callback());
		}, at - now);
	}
	due.add(callback);
	return () => due.delete(callback);
};
/**
* The gap between samples: a frame, so no two are needed in one.
*/
var sampleStep = 16;
/**
* If an outside write, or a seek the WAAPI animation can't follow,
* happens again within this window, the group is being driven every
* frame (scrubbing, drag), which is cheaper on the main thread than
* rebuilding the WAAPI animation every frame.
*/
var churnWindow = 100;
/**
* The last trace of each easing WAAPI can't run into linear(), with its
* number of samples, so the elements that share an easing and duration
* trace it once.
*/
var traced = /* @__PURE__ */ new WeakMap();
var trace = (ease, samples) => {
	let last = traced.get(ease);
	if (last?.[0] !== samples) traced.set(ease, last = [samples, generateLinearEasing(ease, samples + 1, 1)]);
	return last[1];
};
/**
* An easing as WAAPI runs it: a native one by name (excluding CSS
* cubic-bezier approximations of JS math easings), a bezier by its
* values, and anything else traced into linear().
*/
var easingAsString = (ease, samples) => {
	if (/* @__PURE__ */ isBezierDefinition(ease)) return cubicBezierAsString(ease);
	const native = typeof ease === "string" && supportedWaapiEasing[ease];
	return native && native[0] !== "c" ? native : trace(easingDefinitionToFunction(ease), samples);
};
var byTime = (a, b) => a - b;
var getOwner = (options) => options.motionValue.owner;
var getGroup = (element) => transformGroups.get(element);
/**
* Whether an animation has ended, so can leave its group.
*/
var hasEnded = ({ state }) => state === "idle" || state === "finished";
/**
* Whether a track is held (paused or speed 0) and not on a native scroll
* timeline.
*/
var isHeld = (track) => !track.scrollTimeline && (track.parent.holdTime !== null || !track.speed);
/**
* When a track stops moving, in document time (Infinity if it repeats forever).
*/
var endTime = (track) => track.startTime + ((track.options.delay || 0) + track.totalDuration) / track.speed;
/**
* A motion value holds where an animation left it. A value that starts
* where the element already is isn't written, so the owner's latest
* values don't have it. Those hold the keys that have no motion value.
*/
var read = (owner, key) => {
	const value = owner.getValue(key);
	return value ? value.get() : owner.latestValues?.[key];
};
/**
* Build a transform keyframe string from values in transformPropOrder.
* Every key is written, even at its default, so each keyframe has the
* same list of functions and the browser interpolates them one by one.
*/
var toTransform = (values) => {
	let transform = "";
	for (const key in values) transform += transformFunction(key, values[key]) + " ";
	return transform || "none";
};
/**
* How a value joins its element's group. Only property animations pass
* this to the shared clock, so an animation of a number or layout
* progress doesn't bring in the code to compose a transform.
*/
var composition = {
	canAccelerate: canAccelerateTransform,
	join: joinGroup
};
/**
* The values of an animate() call that join its element's group: its
* transforms, and, if the call animates one of those, its other
* compositor values, like opacity, which then share one WAAPI animation.
* Alone, opacity is quicker to start on an animation of its own.
*/
var getTransformComposition = (name, motionValue, composes) => (name !== "pathRotation" && transformProps.has(name) || composes && name !== "transform" && acceleratedValues.has(name)) && motionValue.owner?.current instanceof HTMLElement && supportsWaapi() && supportsLinearEasing() ? composition : void 0;
function canAccelerateTransform(options) {
	const owner = getOwner(options);
	return (
	/**
	* A literal transform, or pathRotation, replaces or adds to the
	* transform we'd build. styleEffect builds its own as "none".
	*/
	(read(owner, "transform") || "none") === "none" && !read(owner, "pathRotation") && 
	/**
	* Layout animations write transform every frame.
	*/
	!owner.projection?.isProjecting() && 
	/**
	* onUpdate, transformTemplate, inertia and custom mixers stay on
	* the main thread. Mixer is asked last, as it's user code.
	*/
	canAccelerateOptions(options, true));
}
/**
* This animation as WAAPI keyframes, if WAAPI can run it: keyframes
* with easings it has or can trace, that repeat as it does. Over a
* scroll timeline, the keyframes span the timeline, delay included.
* Undefined if it can't, so the group runs on the main thread.
*/
function nativeOf(track, isScroll) {
	const { startTime, calculatedDuration, resolvedDuration, totalDuration, options } = track;
	let { speed } = track;
	const { keyframes: keyframes$1, repeat, repeatType, repeatDelay, type, delay } = options;
	const samples = clamp(2, maxSamples, Math.ceil(calculatedDuration / 10));
	let { ease, times } = options;
	let offsets = times || defaultOffset$1(keyframes$1);
	let easings;
	if (!(resolvedDuration < 1e400) || !speed || repeatType === "mirror" || isScroll && repeat || offsets.length !== keyframes$1.length || offsets[0] || offsets[offsets.length - 1] !== 1 || offsets.some((o, i) => i && o <= offsets[i - 1])) return;
	if (type === keyframes) {
		ease ?? (ease = "easeInOut");
		easings = offsets.slice(1).map((_, i) => easingAsString(/* @__PURE__ */ isEasingArray(ease) ? ease[i] || "linear" : ease, samples));
	} else {
		/**
		* A spring moves between two keyframes along its own curve,
		* which is traced from its values. One that starts and ends
		* at the same value, which only its velocity moves, or that
		* moves between values that aren't numbers, is sampled.
		*/
		const from = parseFloat(keyframes$1[0]);
		const range = parseFloat(keyframes$1[1]) - from;
		if (!(Math.abs(range) > 0)) return;
		offsets = [0, 1];
		easings = [generateLinearEasing((p) => (parseFloat(track.sampleTime(delay + p * calculatedDuration, true)) - from) / range, samples + 1, 1)];
	}
	/**
	* A repeat delay holds the last keyframe for its share of each
	* iteration, and the animation ends with its last iteration, before
	* that one's delay. A reversed iteration starts back straight after
	* the hold, and then holds the first keyframe. WAAPI reverses a whole
	* iteration, hold included, so half the hold goes at each end of it,
	* and the animation starts half a hold in.
	*/
	let values = keyframes$1;
	let start = startTime + delay / speed;
	let duration = repeat ? resolvedDuration : totalDuration;
	let iterations = repeat + 1;
	const isReversed = repeatType === "reverse";
	const prepend = () => {
		offsets.unshift(0);
		values = [values[0], ...values];
		easings.unshift("linear");
	};
	if (isScroll) {
		/**
		* Over a scroll timeline, the delay holds the first keyframe for its
		* share of the timeline.
		*/
		if (delay) {
			const share = totalDuration / (delay + totalDuration);
			offsets = offsets.map((o) => 1 - share + o * share);
			prepend();
		}
		start = duration = 0;
		iterations = speed = 1;
	} else if (repeat && repeatDelay) {
		const share = calculatedDuration / resolvedDuration;
		const lead = isReversed ? (1 - share) / 2 : 0;
		offsets = [...offsets.map((o) => lead + o * share), 1];
		values = [...values, values[values.length - 1]];
		easings.push("linear");
		if (isReversed) {
			prepend();
			start -= lead * resolvedDuration / speed;
		}
		iterations -= 1 - share - lead;
	}
	return [
		start,
		duration,
		iterations,
		/**
		* Over a scroll timeline nothing repeats, as checked above.
		*/
		repeat && isReversed ? "alternate" : "normal",
		speed,
		offsets,
		values,
		easings
	];
}
/**
* What the last group composed, and from what, as the elements of one
* call usually compose the same keyframes. Kept until the end of the
* frame.
*/
var lastComposed;
var isSameList = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
/**
* Groups that build straight after the current task build in one
* microtask, rather than one each.
*/
var builds;
/**
* How long before it starts a WAAPI animation is built.
*/
var buildAhead = 100;
var buildSoon = (build) => {
	builds || queueMicrotask(() => {
		const queue = builds;
		builds = void 0;
		queue.forEach((build) => build());
	});
	(builds || (builds = [])).push(build);
};
/**
* Add an animation to its element's group, made if there isn't one.
*/
function joinGroup(track) {
	const owner = getOwner(track.options);
	const group = getGroup(owner.current) || createGroup(owner);
	group.tracks.add(track);
	return group;
}
function createGroup(owner) {
	const element = owner.current;
	const tracks = /* @__PURE__ */ new Set();
	/**
	* Transforms that aren't animating, as built into the WAAPI animation.
	*/
	let statics = {};
	/**
	* The transforms in the WAAPI animation, in order.
	*/
	let keys = [];
	/**
	* Its other compositor values, like opacity, which share its WAAPI
	* animation rather than having one each.
	*/
	let extras = [];
	/**
	* Every value it has composed, which it writes back as inline styles
	* when the WAAPI animation stops.
	*/
	const committed = /* @__PURE__ */ new Set();
	const built = /* @__PURE__ */ new Map();
	/**
	* Builds the WAAPI animation shortly before it starts.
	*/
	let wakeTimer;
	const wake = () => schedule(true);
	/**
	* Each group waiting to build has a timer of its own. Waking several
	* at once, or from one queue of them all, costs more per frame.
	*/
	const sleep = (delay) => {
		clearTimeout(wakeTimer);
		delay === void 0 || (wakeTimer = setTimeout(wake, delay));
	};
	/**
	* How long after it was last built to build it, while waiting.
	*/
	let buildAt;
	/**
	* The WAAPI animation, when it starts relative to when the group was
	* built and how long it runs.
	*/
	let native;
	let scrollAnimation;
	let nativeStart = 0;
	let nativeLength = 0;
	let needsBuild = false;
	let isScheduled = false;
	/**
	* A WAAPI animation composed from animations with different timing
	* runs on past the end of each of them but the last, which finish on a timer without
	* rebuilding it.
	*/
	let cancelEnd;
	let isComposed = false;
	let isEndOnly = false;
	/**
	* Animations have ended that the WAAPI animation still plays, so it
	* can't be retimed for the others.
	*/
	let isStale = false;
	let isEnded = false;
	let hasChurned = false;
	let lastChurn = -1e400;
	const has = (key) => {
		for (const track of tracks) if (track.name === key) return true;
	};
	/**
	* Write the transform as an inline style, from the motion values, as
	* the renderer would.
	*/
	const commit = () => {
		const values = {};
		let hasTransform;
		for (const key of transformPropOrder) {
			const value = read(owner, key);
			if (value !== void 0) hasTransform = values[key] = value;
		}
		committed.forEach((key) => {
			const value = read(owner, key);
			if (value !== void 0) setStyle(element, key, value);
		});
		/**
		* Without transform motion values, the element's own transform,
		* as from a stylesheet, is left alone.
		*/
		hasTransform !== void 0 && setStyle(element, "transform", buildTransform(values, {}));
	};
	/**
	* Cancel the WAAPI animation and remove its handlers, as WebKit never
	* collects an animation once it has run, nor anything its handlers
	* reference (#4034). By default the transform is committed first. The
	* renderer writes its own version on its next render.
	*/
	const stop = (shouldCommit = true) => {
		shouldCommit && commit();
		clearTimeout(wakeTimer);
		cancelEnd?.();
		buildAt = void 0;
		if (native) {
			native.onfinish = native.oncancel = null;
			native.cancel();
			native = scrollAnimation = void 0;
			group.isScrolling = false;
			setCompositorLayer(group, false);
		}
	};
	/**
	* The transforms that aren't animating, and those held, as statics.
	* Those at their default are left out. Returns the animating ones.
	*/
	const readStatics = (now) => {
		const byKey = {};
		statics = {};
		extras = [];
		for (const track of tracks) {
			const { name } = track;
			byKey[name] = track;
			if (!transformProps.has(name)) {
				extras.push(name);
				committed.add(name);
				isHeld(track) && (statics[name] = track.sampleAt(now));
			}
		}
		keys = transformPropOrder.filter((key) => {
			const track = byKey[key];
			if (track && !isHeld(track)) return true;
			const value = statics[key] = track ? track.sampleAt(now) : read(owner, key);
			return value !== void 0 && !isDefaultTransform(key, value);
		});
		return byKey;
	};
	/**
	* Empty keyframe lists for the transform, if there are transforms,
	* and each other value.
	*/
	const listsFor = () => {
		const props = keys.length ? { transform: [] } : {};
		for (const key of extras) props[key] = [];
		return props;
	};
	/**
	* A WAAPI animation that starts by setting its startTime.
	*/
	const create = (keyframes, options) => {
		const animation = createStyleAnimation(element, keyframes, options);
		/**
		* Something else cancelled it, so carry on on the main thread.
		*/
		animation.oncancel = () => native === animation && demote();
		native || setCompositorLayer(group, true);
		return native = animation;
	};
	/**
	* The keyframes of the composed transform, if every moving animation
	* shares its timing: when it starts, its duration, speed and repeats.
	* Each keyframe is at an offset one of them has, where the others
	* either have one too, or hold, and each span between keyframes has
	* the easing of the animations that move over it. Returns undefined
	* if they can't be composed.
	*/
	const compose = (byKey, isScroll) => {
		const natives = {};
		let shared;
		let isSpread = false;
		const offsets = [];
		const all = keys.concat(extras);
		/**
		* The longest of the values on each spring's curve. Springs from
		* rest follow one curve however far they move, and the one that
		* comes to rest last has the others follow its easing, and end
		* with it.
		*/
		const curves = {};
		for (const key of all) {
			const track = byKey[key];
			if (!track || isHeld(track)) continue;
			const keyframes = nativeOf(track, isScroll);
			if (!keyframes) return;
			natives[key] = keyframes;
			const { curve } = track.options;
			if (curve && !(curves[curve]?.[1] >= keyframes[1])) curves[curve] = keyframes;
		}
		for (const key in natives) {
			const keyframes = natives[key];
			const longest = curves[byKey[key].options.curve];
			if (longest) {
				keyframes[1] = longest[1];
				keyframes[7] = longest[7];
			}
			if (shared) {
				if (keyframes[2] !== shared[2] || keyframes[3] !== shared[3] || keyframes[4] !== shared[4]) return;
				isSpread || (isSpread = Math.abs(keyframes[0] - shared[0]) > 1 || Math.abs(keyframes[1] - shared[1]) > 1);
			}
			shared || (shared = keyframes);
		}
		/**
		* Nothing moves.
		*/
		if (!shared) return null;
		let { 0: start, 1: length, 2: iterations, 3: direction, 4: speed } = shared;
		/**
		* Animations played once that start or end at different times
		* share one timeline, from the first start to the last end. Each
		* holds its first keyframe before it starts and its last after it
		* ends.
		*/
		const list = Object.values(natives);
		if (isSpread) {
			if (iterations !== 1 || !(speed > 0)) return;
			start = Math.min(...list.map((keyframes) => keyframes[0]));
			length = Math.max(...list.map(([from, duration]) => (from - start) * speed + duration));
			/**
			* Not across a gap where nothing moves, which would hold a
			* layer through it.
			*/
			let end = start;
			for (const [from, duration] of [...list].sort((a, b) => a[0] - b[0])) {
				if (from > end + 1) return;
				end = Math.max(end, from + duration / speed);
			}
			for (const keyframes of list) {
				const lead = (keyframes[0] - start) * speed;
				keyframes[5] = keyframes[5].map((offset) => (lead + offset * keyframes[1]) / length);
			}
		}
		for (const keyframes of list) for (const offset of keyframes[5]) offsets.includes(offset) || offsets.push(offset);
		offsets.sort(byTime);
		/**
		* Every value has a keyframe at every offset, as when they share
		* their timing, so each span has the easing of the values that
		* move over it, if they agree.
		*/
		if (list.every((keyframes) => keyframes[5].length === offsets.length)) {
			const easing = [];
			const props = listsFor();
			let fits = true;
			for (let i = 0; i < offsets.length; i++) {
				const values = {};
				let ease;
				for (const key of all) {
					const keyframes = natives[key];
					const value = keyframes ? keyframes[6][i] : statics[key];
					if (keyframes && value !== keyframes[6][i + 1]) {
						if (ease && ease !== keyframes[7][i]) fits = false;
						ease = keyframes[7][i];
					}
					props[key] ? props[key].push(value) : values[key] = value;
				}
				props.transform?.push(toTransform(values));
				i < offsets.length - 1 && easing.push(ease || "linear");
			}
			if (fits) return [
				start,
				length,
				iterations,
				direction,
				speed,
				offsets,
				props,
				easing
			];
		}
		const canSample = iterations === 1 && !isScroll;
		const timeAt = (offset) => start + offset * length / speed;
		/**
		* The index of a value's keyframe at an offset or, if it has none,
		* of the span it's in: -1 before it starts, its last after it ends.
		*/
		const indexAt = (kfOffsets, offset) => {
			const last = kfOffsets.length - 1;
			const index = kfOffsets.indexOf(offset);
			return index >= 0 || offset > kfOffsets[last] ? index >= 0 ? index : last : kfOffsets.findIndex((o) => o > offset) - 1;
		};
		const isMovingAt = (kfValues, index) => index >= 0 && index < kfValues.length - 1 && kfValues[index] !== kfValues[index + 1];
		/**
		* The easing of each span between offsets, if every value that
		* moves over it has one it can follow exactly: its own, over a
		* span it moves across whole, or linear, which splits exactly
		* anywhere. These must agree. Undefined if not, so it's sampled
		* rather than traced: Safari runs an animation with a linear()
		* easing on the main thread.
		*/
		const eases = offsets.slice(1).map((end, i) => {
			let ease = "linear";
			let found;
			let isExact = true;
			for (const key in natives) {
				const { 5: kfOffsets, 6: kfValues, 7: kfEases } = natives[key];
				const index = indexAt(kfOffsets, offsets[i]);
				if (!isMovingAt(kfValues, index)) continue;
				const own = kfEases[index];
				if ((kfOffsets[index] !== offsets[i] || kfOffsets[index + 1] !== end) && (isScroll || own !== "linear") || found && found !== own) isExact = false;
				ease = found = own;
			}
			if (isExact) return ease;
		});
		/**
		* Spans that can't be followed exactly are sampled, as keyframes
		* the browser runs linearly between. Once, rather than until the
		* first value ends, so the WAAPI animation is built only once.
		* Half as densely as that would, as every keyframe adds to the
		* cost of building it and of each frame, and the straight lines
		* between them stay close to the curves.
		*/
		let unfitLength = 0;
		eases.forEach((ease, i) => ease === void 0 && (unfitLength += offsets[i + 1] - offsets[i]));
		if (unfitLength && !canSample) return;
		const step = Math.max(32 * speed / length, 2 * unfitLength / maxSamples);
		const keyframeOffsets = [];
		const easing = [];
		const props = listsFor();
		/**
		* Adds the keyframe at an offset, in the span of a row, or returns
		* true if a sampled value can't join the keyframes.
		*/
		const add = (offset, i, isSample) => {
			const values = {};
			for (const key of all) {
				let value = statics[key];
				if (natives[key]) {
					const { 5: kfOffsets, 6: kfValues } = natives[key];
					const index = indexAt(kfOffsets, offsets[i]);
					value = kfValues[Math.max(index, 0)];
					if (isMovingAt(kfValues, index) && (isSample || kfOffsets[index] !== offset)) {
						const own = value;
						value = byKey[key].sampleAt(timeAt(offset));
						if (typeof value !== typeof own) return true;
					}
				}
				props[key] ? props[key].push(value) : values[key] = value;
			}
			props.transform?.push(toTransform(values));
			keyframeOffsets.push(offset);
		};
		for (let i = 0; i < offsets.length; i++) {
			if (add(offsets[i], i)) return;
			if (i < eases.length) {
				const ease = eases[i];
				if (ease === void 0) for (let o = offsets[i] + step; o < offsets[i + 1] - step / 2; o += step) {
					easing.push("linear");
					if (add(o, i, true)) return;
				}
				easing.push(ease || "linear");
			}
		}
		isComposed = isSpread;
		return [
			start,
			length,
			iterations,
			direction,
			speed,
			keyframeOffsets,
			props,
			easing
		];
	};
	/**
	* The keyframes compose() makes, or those the last group made in this
	* frame, if it made them from the same values. Animations with the same
	* plan differ only by these inputs.
	*/
	const composeShared = (byKey, now) => {
		const inputs = [
			now,
			keys + "",
			extras + ""
		];
		for (const key of keys.concat(extras)) {
			const track = byKey[key];
			if (track && !isHeld(track)) {
				const { delay, velocity, times, keyframes } = track.options;
				inputs.push(track.plan, track.startTime, track.speed, delay, velocity, times + "", keyframes.length, ...keyframes);
			} else inputs.push(statics[key]);
		}
		let composed;
		if (lastComposed && isSameList(lastComposed[0], inputs)) [, composed, isComposed] = lastComposed;
		else {
			composed = compose(byKey);
			if (!composed) return composed;
			lastComposed || frame.postRender(() => lastComposed = void 0);
			lastComposed = [
				inputs,
				composed,
				isComposed
			];
		}
		/**
		* Building replaces its keyframe lists, so it's given its own set.
		*/
		const copy = [...composed];
		copy[6] = { ...composed[6] };
		return copy;
	};
	/**
	* Animations whose timing isn't shared, as when one interrupts
	* another part way through, are sampled together from now until the
	* first of them ends, as keyframes the browser runs linearly between.
	* The rest are rebuilt then, from where they are. A loop that starts
	* again in that time is sampled either side of the jump (an iteration
	* ends at, not before, its boundary), so it doesn't play as a quick
	* sweep. Returns undefined if nothing finite
	* moves.
	*/
	const sample = (byKey, now) => {
		let end = 1e400;
		const times = [];
		const moving = [];
		for (const track of tracks) {
			if (track.speed < 0) return;
			if (isHeld(track)) continue;
			moving.push(track);
			end = Math.min(end, endTime(track));
		}
		if (!(end < 1e400)) return;
		const duration = end - now;
		const step = Math.max(sampleStep, duration / maxSamples);
		for (let t = now; t < end; t += step) times.push(t);
		times.push(end);
		for (const track of moving) {
			const { startTime, speed, resolvedDuration, options } = track;
			const { delay, repeat, repeatType } = options;
			if (!repeat || repeatType !== "loop") continue;
			const start = startTime + delay / speed;
			const cycle = resolvedDuration / speed;
			for (let t = start + cycle * Math.ceil((now - start) / cycle); t < end; t += cycle) t > now && times.push(t, t + .01);
		}
		times.sort(byTime);
		const at = (key, t) => {
			const track = byKey[key];
			return track && !isHeld(track) ? track.sampleAt(t) : statics[key];
		};
		const props = listsFor();
		for (const t of times) {
			const values = {};
			for (const key of keys) values[key] = at(key, t);
			props.transform?.push(toTransform(values));
			for (const key of extras) props[key].push(at(key, t));
		}
		return [
			now,
			duration,
			1,
			"normal",
			1,
			times.map((t) => (t - now) / duration),
			props
		];
	};
	/**
	* Replace the WAAPI animation with one built from now. Returns
	* undefined if the animations can't be composed.
	*/
	const animate = (now) => {
		isStale = false;
		built.clear();
		for (const track of tracks) built.set(track, [
			track.at(now),
			track.speed,
			isHeld(track)
		]);
		const byKey = readStatics(now);
		isComposed = false;
		let composed = composeShared(byKey, now);
		composed === void 0 && (composed = sample(byKey, now));
		stop(false);
		/**
		* Everything is held, so hold it with an inline style instead.
		*/
		if (composed === null) {
			commit();
			return true;
		}
		if (!composed) return;
		let [start, duration, iterations, direction, speed, offsets, props, easing] = composed;
		let endDelay = 0;
		/**
		* Played once, it's built from when it starts to move until it
		* stops, as a sequence segment, holding its last keyframe until
		* the animations end.
		*/
		if (iterations === 1 && speed > 0) {
			const lists = Object.values(props);
			const row = (i) => lists.map((list) => list[i]) + "";
			let first = 0;
			let last = offsets.length - 1;
			while (first < last && row(first + 1) === row(first)) first++;
			while (last > first && row(last - 1) === row(last)) last--;
			if (first < last) {
				const from = offsets[first];
				const span = offsets[last] - from;
				start += from * duration / speed;
				endDelay = (1 - offsets[last]) * duration;
				duration *= span;
				offsets = offsets.slice(first, last + 1).map((offset) => (offset - from) / span);
				for (const key in props) props[key] = props[key].slice(first, last + 1);
				easing && (easing = easing.slice(first, last));
				/**
				* Until shortly before then, it isn't built, so a stagger or
				* sequence doesn't make every element a compositor layer at
				* once. Its motion values hold where it starts, for the
				* renderer to write. Builds due in the same window run
				* together, 100-200ms early, so a stagger changes layout
				* once per batch rather than once per frame.
				*/
				const wait = Math.floor((start - buildAhead) / buildAhead) * buildAhead - now;
				if (wait > 0) {
					tracks.forEach((track) => track.sync());
					sleep(buildAt = wait);
					return true;
				}
			}
		}
		/**
		* Only what moves is animated, and what doesn't is held with an
		* inline style. A transform that doesn't move, even at its
		* default, would make the element a containing block. If nothing
		* moves, the empty animation still finishes the animations.
		*/
		let keyframes = null;
		let hasHeld = false;
		for (const key in props) {
			const values = props[key];
			values.some((v) => v !== values[0]) ? (keyframes || (keyframes = {}))[key] = values : hasHeld = true;
		}
		hasHeld && commit();
		if (keyframes && offsets.length > 2) {
			keyframes.offset = offsets;
			easing?.some((e) => e !== "linear") && (keyframes.easing = easing);
		}
		nativeStart = start - now;
		nativeLength = duration * iterations + endDelay;
		const animation = create(keyframes, {
			duration,
			iterations,
			direction,
			endDelay,
			easing: offsets.length > 2 ? "linear" : easing?.[0] || "linear",
			fill: "both"
		});
		speed !== 1 && (animation.playbackRate = speed);
		animation.startTime = time$1.now() + nativeStart;
		/**
		* Rebuild anything that carries on past its end.
		*/
		if (iterations < 1e400) animation.onfinish = wake;
		return true;
	};
	/**
	* Build one WAAPI animation on a native scroll timeline every
	* animation follows. Each animation runs from its start to its end
	* over the timeline, as one followed from JS does.
	*/
	const buildScroll = (timeline) => {
		built.clear();
		const composed = compose(readStatics(time$1.now()), true);
		stop(false);
		if (!composed) return composed === null ? commit() : demote(true);
		const props = composed[6];
		props.offset = composed[5];
		props.easing = composed[7];
		const animation = create(props, {
			duration: 1e3,
			fill: "both"
		});
		animation.timeline = timeline.timeline;
		timeline.onAttach ? timeline.onAttach(animation) : animation.play();
		scrollAnimation = animation;
		group.isScrolling = true;
		/**
		* If it was held before it joined its timeline, the end of that
		* hold has nothing to return.
		*/
		forgetLayer(group);
	};
	/**
	* If no animations are left, write where they got to and cancel the
	* WAAPI animation. Returns whether the group ended.
	*/
	const end = () => {
		if (tracks.size) return false;
		isEnded = true;
		forgetLayer(group);
		/**
		* The element may have a newer group if this one was detached
		* (see handOffElementState).
		*/
		getGroup(element) === group && transformGroups.delete(element);
		group.isJS || stop();
		return true;
	};
	const build = () => {
		const now = time$1.now();
		/**
		* Finish the animations that have reached their end, which the
		* WAAPI animation has already rendered.
		*/
		if (!group.isJS) {
			group.isFinishing = true;
			tracks.forEach((track) => {
				if (track.state !== "running" || track.scrollTimeline) return;
				const { speed } = track;
				/**
				* Played backwards, it finishes at its start.
				*/
				if (!(speed > 0 ? endTime(track) <= now + 1 : speed < 0 && track.at(now) <= 1)) return;
				track.complete();
				/**
				* From now it's checked for outside writes like any other
				* static transform. If the WAAPI animation never rendered
				* it (it was instant), rebuild with its value.
				*/
				statics[track.name] = read(owner, track.name);
				built.has(track) || (needsBuild = true);
			});
			group.isFinishing = false;
		}
		isScheduled = false;
		if (isEnded) return;
		tracks.forEach((track) => hasEnded(track) && tracks.delete(track));
		if (end()) return;
		let timeline = false;
		for (const track of tracks) {
			const { scrollTimeline } = track;
			if (!track.canAccelerate || timeline !== false && scrollTimeline !== timeline) return demote(true);
			timeline = scrollTimeline;
		}
		/**
		* While too many elements repaint every frame, it stays on the
		* main thread, unless it's on a scroll timeline.
		*/
		if (!timeline && holdTransforms(group)) return demote(true);
		/**
		* Everything that kept the group on the main thread has finished,
		* so move the remaining animations back to the compositor.
		*/
		if (group.isJS) {
			group.isJS = false;
			needsBuild = true;
		}
		const shouldBuild = needsBuild;
		const churned = hasChurned;
		const endOnly = isEndOnly && native;
		needsBuild = hasChurned = isEndOnly = false;
		if (timeline) return buildScroll(timeline);
		/**
		* If only an animation reached its end, which the WAAPI animation
		* holds, it carries on as it is.
		*/
		isStale || (isStale = !!endOnly);
		if (!endOnly && (shouldBuild || isStale || !groupSupport.retime?.(tracks, built, native, buildAt, nativeStart, nativeLength, sleep, now, churned))) {
			if (churned) {
				if (now - lastChurn < churnWindow) return demote();
				lastChurn = now;
			}
			/**
			* Timing that isn't shared runs on the main thread until it
			* is again, as when a value joining a loop ends.
			*/
			if (!animate(now)) return demote(true);
		} else if (buildAt !== void 0 && !churned)
 /**
		* Still waiting to build, so the values still hold where
		* they start.
		*/
		return;
		arm(now);
		/**
		* Held animations don't move, so set their motion values to where
		* they're held, as a JSAnimation would on its next tick. Pausing
		* and seeking schedule this, so it's once however many there are.
		*/
		tracks.forEach((track) => isHeld(track) && track.sync());
	};
	/**
	* Wake when the first animation to end before the last does, to
	* finish it.
	*/
	const arm = (now) => {
		cancelEnd?.();
		if (!native || !isComposed) return;
		let next = 1e400;
		let last = 0;
		for (const track of tracks) {
			if (isHeld(track) || track.speed <= 0) continue;
			const end = endTime(track);
			end > now + 1 && (next = Math.min(next, end));
			last = Math.max(last, end);
		}
		next < last - 1 && (cancelEnd = after(next, now, () => {
			const wasScheduled = isScheduled;
			schedule(false);
			isEndOnly = !wasScheduled;
		}));
	};
	const schedule = (build_, isChurn) => {
		if (isEnded) return;
		isEndOnly = false;
		needsBuild || (needsBuild = build_);
		hasChurned || (hasChurned = !!isChurn);
		/**
		* Build in this frame's render step, so it's in place before
		* anything reads the DOM in postRender, or straight after the
		* current task outside of a frame.
		*/
		if (!isScheduled) {
			isScheduled = true;
			frameData.isProcessing ? frame.render(build, false, true) : buildSoon(build);
		}
	};
	const demote = (canReturn) => {
		if (group.isJS || isEnded) return;
		/**
		* Unless only another animation is holding the group on the
		* main thread, these animations stay there until they end.
		*/
		tracks.forEach((track) => {
			track.isAccelerated() && track.sync();
			canReturn || (track.canAccelerate = false);
		});
		group.isJS = true;
		built.clear();
		stop();
		/**
		* Paused animations tick too, as a JSAnimation does, so one
		* paused before its first frame still renders it.
		*/
		tracks.forEach((track) => hasEnded(track) || track.parent.js?.start());
		/**
		* Values on a native scroll timeline follow it from JS instead.
		*/
		tracks.forEach((track) => track.scrollTimeline && track.observe());
		return true;
	};
	const group = {
		tracks,
		isJS: false,
		isFinishing: false,
		schedule,
		demote,
		scrollTime(track) {
			const progress = !group.isJS && scrollAnimation?.effect?.getComputedTiming().progress;
			return typeof progress === "number" ? progress * track.iterationDuration * 1e3 : void 0;
		},
		/**
		* End the group now, rather than when it next builds, so the
		* element's transform is the caller's again as soon as its last
		* animation is stopped.
		*/
		release(track) {
			/**
			* Only drop the stopped animation. Others can be idle because
			* they're part way through play(), and are about to run.
			*/
			hasEnded(track) && tracks.delete(track);
			end() || schedule(true);
		},
		/**
		* An outside write. Rebuild once, but if it keeps happening, move
		* to the main thread.
		*/
		check() {
			if (group.isJS) return;
			for (const key in statics) if (read(owner, key) !== statics[key] && !has(key)) return schedule(true, true);
		}
	};
	transformGroups.set(element, group);
	return group;
}
// node_modules/motion-dom/dist/es/animation/waapi/easing/map-easing.mjs
function mapEasingToNativeEasing(easing, duration) {
	if (!easing) return;
	else if (typeof easing === "function") return supportsLinearEasing() ? generateLinearEasing(easing, duration) : "ease-out";
	else if (/* @__PURE__ */ isBezierDefinition(easing)) return cubicBezierAsString(easing);
	else if (Array.isArray(easing)) return easing.map((segmentEasing) => mapEasingToNativeEasing(segmentEasing, duration) || supportedWaapiEasing.easeOut);
	else return supportedWaapiEasing[easing];
}
// node_modules/motion-dom/dist/es/animation/generators/utils/is-generator.mjs
function isGenerator(type) {
	return typeof type === "function" && "applyToOptions" in type;
}
// node_modules/motion-dom/dist/es/animation/utils/calc-child-stagger.mjs
/**
* Each child's index in document order. Sorting compares DOM positions, so
* a parent's dispatch works it out once for all its children.
*/
var getChildOrder = (children) => Array.from(children).sort((a, b) => a.sortNodePosition(b));
function calcChildStagger(children, child, delayChildren, staggerChildren = 0, staggerDirection = 1, order) {
	const isFunction = typeof delayChildren === "function";
	/**
	* Without a stagger, no delay depends on the child's place, so the
	* children aren't sorted.
	*/
	if (!isFunction && !staggerChildren) return 0;
	const index = (order || getChildOrder(children)).indexOf(child);
	const numChildren = children.size;
	return isFunction ? delayChildren(index, numChildren) : staggerDirection === 1 ? index * staggerChildren : (numChildren - 1 - index) * staggerChildren;
}
// node_modules/motion-dom/dist/es/value/index.mjs
/**
* Maximum time between the value of two frames, beyond which we
* assume the velocity has since been 0.
*/
var MAX_VELOCITY_DELTA = 30;
var isFloat = (value) => {
	return !isNaN(parseFloat(value));
};
var collectMotionValues = { current: void 0 };
/**
* `MotionValue` is used to track the state and velocity of motion values.
*
* @public
*/
var MotionValue = class {
	/**
	* @param init - The initiating value
	* @param config - Optional configuration options
	*
	* -  `transformer`: A function to transform incoming values with.
	*/
	constructor(init, options = {}) {
		/**
		* Tracks whether this value can output a velocity. Currently this is only true
		* if the value is numerical, but we might be able to widen the scope here and support
		* other value types.
		*
		* @internal
		*/
		this.canTrackVelocity = null;
		this.hasAnimated = false;
		this.setCurrent(init);
		this.owner = options.owner;
	}
	setCurrent(current) {
		this.current = current;
		this.updatedAt = time$1.now();
		if (this.canTrackVelocity === null && current !== void 0) this.canTrackVelocity = isFloat(this.current);
	}
	setPrevFrameValue(prevFrameValue = this.current) {
		this.prevFrameValue = prevFrameValue;
		this.prevUpdatedAt = this.updatedAt;
	}
	/**
	* Adds a function that will be notified when the `MotionValue` is updated.
	*
	* It returns a function that, when called, will cancel the subscription.
	*
	* When calling `onChange` inside a React component, it should be wrapped with the
	* `useEffect` hook. As it returns an unsubscribe function, this should be returned
	* from the `useEffect` function to ensure you don't add duplicate subscribers..
	*
	* ```jsx
	* export const MyComponent = () => {
	*   const x = useMotionValue(0)
	*   const y = useMotionValue(0)
	*   const opacity = useMotionValue(1)
	*
	*   useEffect(() => {
	*     function updateOpacity() {
	*       const maxXY = Math.max(x.get(), y.get())
	*       const newOpacity = transform(maxXY, [0, 100], [1, 0])
	*       opacity.set(newOpacity)
	*     }
	*
	*     const unsubscribeX = x.on("change", updateOpacity)
	*     const unsubscribeY = y.on("change", updateOpacity)
	*
	*     return () => {
	*       unsubscribeX()
	*       unsubscribeY()
	*     }
	*   }, [])
	*
	*   return <motion.div style={{ x }} />
	* }
	* ```
	*
	* @param subscriber - A function that receives the latest value.
	* @returns A function that, when called, will cancel this subscription.
	*
	* @deprecated
	*/
	onChange(subscription) {
		return this.on("change", subscription);
	}
	on(eventName, callback) {
		var _a;
		if (eventName === "change") {
			this.addChangeSubscriber(callback);
			return () => this.removeChangeSubscriber(callback);
		}
		return ((_a = this.events || (this.events = {}))[eventName] || (_a[eventName] = new SubscriptionManager())).add(callback);
	}
	/**
	* on("change"), without making a function to unsubscribe, for
	* subscribers that unsubscribe with removeChangeSubscriber().
	*/
	addChangeSubscriber(callback) {
		var _a;
		if (!this.events?.change && !this.changeSubscriber) this.changeSubscriber = callback;
		else {
			const change = (_a = this.events || (this.events = {})).change || (_a.change = new SubscriptionManager());
			if (this.changeSubscriber) {
				change.add(this.changeSubscriber);
				this.changeSubscriber = void 0;
			}
			change.add(callback);
		}
	}
	removeChangeSubscriber(callback) {
		if (this.changeSubscriber === callback) this.changeSubscriber = void 0;
		else this.events?.change?.remove(callback);
		this.stopIfUnobserved();
	}
	/**
	* If we have no more change listeners by the start
	* of the next frame, stop active animations.
	*/
	stopIfUnobserved() {
		frame.read(() => {
			if (!this.changeSubscriber && !this.events?.change?.getSize()) this.stop();
		});
	}
	clearListeners() {
		this.changeSubscriber = void 0;
		for (const eventManagers in this.events) this.events[eventManagers].clear();
	}
	/**
	* Attaches a passive effect to the `MotionValue`.
	*/
	attach(passiveEffect, stopPassiveEffect) {
		this.passiveEffect = passiveEffect;
		this.stopPassiveEffect = stopPassiveEffect;
	}
	/**
	* Sets the state of the `MotionValue`.
	*
	* @remarks
	*
	* ```jsx
	* const x = useMotionValue(0)
	* x.set(10)
	* ```
	*
	* @param latest - Latest value to set.
	* @param render - Whether to notify render subscribers. Defaults to `true`
	*
	* @public
	*/
	set(v) {
		this.passiveEffect ? this.passiveEffect(v, this.boundUpdateAndNotify || (this.boundUpdateAndNotify = (v) => this.updateAndNotify(v))) : this.updateAndNotify(v);
	}
	setWithVelocity(prev, current, delta) {
		this.set(current);
		this.prev = void 0;
		this.prevFrameValue = prev;
		this.prevUpdatedAt = this.updatedAt - delta;
	}
	/**
	* Set the state of the `MotionValue`, stopping any active animations,
	* effects, and resets velocity to `0`.
	*/
	jump(v, endAnimation = true) {
		if (endAnimation) {
			/**
			* Stop first, as stopping a running animation can set the
			* value it's showing, which would replace v. Marking the value
			* as updated now skips a JS animation's catch-up tick on stop,
			* which could otherwise complete it.
			*/
			this.updatedAt = time$1.now();
			this.stop();
		}
		this.updateAndNotify(v);
		this.prev = v;
		this.prevUpdatedAt = this.prevFrameValue = void 0;
		this.stopPassiveEffect?.();
	}
	dirty() {
		const { current, changeSubscriber } = this;
		/**
		* One or the other exists. Subscribing during the direct
		* subscriber's call moves it into a new manager, which must not
		* then be notified for the same change.
		*/
		if (changeSubscriber) changeSubscriber(current);
		else this.events?.change?.notify(current);
	}
	addDependent(dependent) {
		(this.dependents || (this.dependents = /* @__PURE__ */ new Set())).add(dependent);
	}
	removeDependent(dependent) {
		this.dependents?.delete(dependent);
	}
	updateAndNotify(v) {
		const currentTime = time$1.now();
		/**
		* If we're updating the value during another frame or eventloop
		* than the previous frame, then the we set the previous frame value
		* to current.
		*/
		const prev = this.prev = this.current;
		if (this.updatedAt !== currentTime) {
			this.prevFrameValue = prev;
			this.prevUpdatedAt = this.updatedAt;
		}
		this.current = v;
		this.updatedAt = currentTime;
		if (this.canTrackVelocity === null && v !== void 0) this.canTrackVelocity = isFloat(v);
		if (v !== prev) {
			this.dirty();
			if (this.dependents) for (const dependent of this.dependents) dependent.dirty();
		}
	}
	/**
	* Returns the latest state of `MotionValue`
	*
	* @returns - The latest state of `MotionValue`
	*
	* @public
	*/
	get() {
		collectMotionValues.current?.push(this);
		/**
		* A value animating on the compositor isn't updated every frame,
		* so read it from its animation.
		*/
		const sampled = this.animation?.liveValue?.();
		return sampled === void 0 ? this.current : sampled;
	}
	/**
	* The value as last set. Unlike get(), this doesn't read an animation
	* running on the compositor, which renders the value itself.
	*/
	getCurrent() {
		return this.current;
	}
	/**
	* @public
	*/
	getPrevious() {
		return this.prev;
	}
	/**
	* Returns the latest velocity of `MotionValue`
	*
	* @returns - The latest velocity of `MotionValue`. Returns `0` if the state is non-numerical.
	*
	* @public
	*/
	getVelocity() {
		const currentTime = time$1.now();
		if (!this.canTrackVelocity || this.prevFrameValue === void 0 || currentTime - this.updatedAt > MAX_VELOCITY_DELTA) return 0;
		const delta = Math.min(this.updatedAt - this.prevUpdatedAt, MAX_VELOCITY_DELTA);
		const { current, prevFrameValue } = this;
		return /* @__PURE__ */ velocityPerSecond(typeof current === "number" && typeof prevFrameValue === "number" ? current - prevFrameValue : parseFloat(current) - parseFloat(prevFrameValue), delta);
	}
	/**
	* Registers a new animation to control this `MotionValue`. Only one
	* animation can drive a `MotionValue` at one time.
	*
	* ```jsx
	* value.start()
	* ```
	*
	* @param animation - A function that starts the provided animation
	*/
	start(startAnimation) {
		return new Promise((resolve) => this.run(startAnimation, resolve));
	}
	/**
	* As start(), without making a promise, for animations started
	* internally, which complete through their own controls.
	*/
	run(startAnimation, onComplete) {
		this.stop();
		this.hasAnimated = true;
		/**
		* Guard against animations that complete before startAnimation
		* has returned.
		*/
		let isComplete = false;
		let animation;
		animation = startAnimation(() => {
			isComplete = true;
			this.events?.animationComplete?.notify();
			if (this.animation === animation) this.animation = void 0;
			onComplete?.();
		});
		if (!isComplete) this.animation = animation;
		this.events?.animationStart?.notify();
	}
	/**
	* Stop the currently active animation.
	*
	* @public
	*/
	stop() {
		if (this.animation) {
			this.animation.stop();
			this.events?.animationCancel?.notify();
		}
		this.animation = void 0;
	}
	/**
	* Returns `true` if this value is currently animating.
	*
	* @public
	*/
	isAnimating() {
		return !!this.animation;
	}
	/**
	* Destroy and clean up subscribers to this `MotionValue`.
	*
	* The `MotionValue` hooks like `useMotionValue` and `useTransform` automatically
	* handle the lifecycle of the returned `MotionValue`, so this method is only necessary if you've manually
	* created a `MotionValue` via the `motionValue` function.
	*
	* @public
	*/
	destroy() {
		this.dependents?.clear();
		this.events?.destroy?.notify();
		this.clearListeners();
		this.stop();
		this.stopPassiveEffect?.();
	}
};
function motionValue(init, options) {
	return new MotionValue(init, options);
}
// node_modules/motion-dom/dist/es/animation/utils/is-animatable.mjs
/**
* Check if a value is animatable. Examples:
*
* ✅: 100, "100px", "#fff"
* ❌: "block", "url(2.jpg)"
* @param value
*
* @internal
*/
var isAnimatable = (value, name) => {
	if (name === "zIndex") return false;
	if (typeof value === "number" || Array.isArray(value)) return true;
	if (typeof value === "string" && (complex.test(value) || value === "0") && !value.startsWith("url(")) return true;
	return false;
};
// node_modules/motion-dom/dist/es/animation/utils/can-animate.mjs
function hasKeyframesChanged(keyframes) {
	const current = keyframes[0];
	if (keyframes.length === 1) return true;
	for (let i = 0; i < keyframes.length; i++) if (keyframes[i] !== current) return true;
}
function canAnimate(keyframes, name, type, velocity) {
	/**
	* Check if we're able to animate between the start and end keyframes,
	* and throw a warning if we're attempting to animate between one that's
	* animatable and another that isn't.
	*/
	const originKeyframe = keyframes[0];
	if (originKeyframe === null) return false;
	/**
	* These aren't traditionally animatable but we do support them.
	* In future we could look into making this more generic or replacing
	* this function with mix() === mixImmediate
	*/
	if (name === "display" || name === "visibility") return true;
	const targetKeyframe = keyframes[keyframes.length - 1];
	const isOriginAnimatable = isAnimatable(originKeyframe, name);
	const isTargetAnimatable = isAnimatable(targetKeyframe, name);
	if (!isOriginAnimatable || !isTargetAnimatable) return false;
	return hasKeyframesChanged(keyframes) || (type === "spring" || isGenerator(type)) && velocity;
}
// node_modules/motion-dom/dist/es/animation/utils/default-transitions.mjs
var underDampedSpring = {
	type: "spring",
	stiffness: 500,
	damping: 25,
	restSpeed: 10
};
var criticallyDampedSpring = (target) => ({
	type: "spring",
	stiffness: 550,
	damping: target === 0 ? 2 * Math.sqrt(550) : 30,
	restSpeed: 10
});
var keyframesTransition = {
	type: "keyframes",
	duration: .8
};
/**
* Default easing curve is a slightly shallower version of
* the default browser easing curve.
*/
var ease$1 = {
	type: "keyframes",
	ease: [
		.25,
		.1,
		.35,
		1
	],
	duration: .3
};
var getDefaultTransition = (valueKey, { keyframes }) => {
	if (keyframes.length > 2) return keyframesTransition;
	else if (transformProps.has(valueKey)) return valueKey.startsWith("scale") ? criticallyDampedSpring(keyframes[1]) : underDampedSpring;
	return ease$1;
};
// node_modules/motion-dom/dist/es/animation/utils/resolve-transition.mjs
/**
* If `transition` has `inherit: true`, shallow-merge it with
* `parentTransition` (child keys win) and strip the `inherit` key.
* Otherwise return `transition` unchanged.
*/
function resolveTransition(transition, parentTransition) {
	if (transition?.inherit && parentTransition) {
		const { inherit: _, ...rest } = transition;
		return {
			...parentTransition,
			...rest
		};
	}
	return transition;
}
// node_modules/motion-dom/dist/es/animation/utils/get-value-transition.mjs
function getValueTransition(transition, key) {
	const valueTransition = transition?.[key] ?? transition?.["default"] ?? transition;
	if (valueTransition !== transition) return resolveTransition(valueTransition, transition);
	return valueTransition;
}
// node_modules/motion-dom/dist/es/animation/utils/is-transition-defined.mjs
var orchestrationKeys = /* @__PURE__ */ new Set([
	"when",
	"delay",
	"delayChildren",
	"staggerChildren",
	"staggerDirection",
	"repeat",
	"repeatType",
	"repeatDelay",
	"from",
	"elapsed",
	"out",
	"mixer"
]);
/**
* Decide whether a transition is defined on a given Transition.
* This filters out orchestration options and returns true
* if any options are left.
*/
function isTransitionDefined(transition) {
	for (const key in transition) if (!orchestrationKeys.has(key)) return true;
	return false;
}
// node_modules/motion-dom/dist/es/animation/utils/make-animation-instant.mjs
function makeAnimationInstant(options) {
	options.duration = 0;
	options.type = "keyframes";
}
// node_modules/motion-dom/dist/es/animation/utils/resolved-options.mjs
/**
* Fill in the defaults of a value's options, before its keyframes
* resolve. animateMotionValue builds a fresh options object per value, so
* it's completed in place rather than copied.
*/
function fillAnimationDefaults(options) {
	options.autoplay ?? (options.autoplay = true);
	options.delay ?? (options.delay = 0);
	options.type ?? (options.type = "keyframes");
	options.repeat ?? (options.repeat = 0);
	options.repeatDelay ?? (options.repeatDelay = 0);
	options.repeatType ?? (options.repeatType = "loop");
}
// node_modules/motion-dom/dist/es/animation/animate/multi-value.mjs
/**
* Value transitions differ between subjects by a stagger's delay, or a
* sequence's times, so a plan is reused for a transition with the same
* options otherwise.
*/
function isSameTransition(a, b) {
	if (a === b) return true;
	let n = 0;
	for (const key in a) {
		if (key !== "delay" && key !== "times" && !isSame(a[key], b[key])) return false;
		n++;
	}
	for (const _ in b) n--;
	return n === 0;
}
/**
* Sequences make new easing arrays for each value.
*/
var isSame = (a, b) => a === b || Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]);
function makePlan(name, transition, keyframes, element) {
	const base = {
		ease: "easeOut",
		...transition,
		name,
		element,
		hasOnUpdate: !!transition.onUpdate
	};
	base.onUpdate = base.onComplete = base.velocity = void 0;
	/**
	* Without a transition for this value, it's given one for its kind.
	*/
	if (!isTransitionDefined(transition)) Object.assign(base, getDefaultTransition(name, { keyframes }));
	base.duration && (base.duration = /* @__PURE__ */ secondsToMilliseconds(base.duration));
	base.repeatDelay && (base.repeatDelay = /* @__PURE__ */ secondsToMilliseconds(base.repeatDelay));
	const isInstant = base.type === false || base.duration === 0 && !base.repeatDelay;
	const isSkipped = Boolean(MotionGlobalConfig.instantAnimations || MotionGlobalConfig.skipAnimations || element?.shouldSkipAnimations || transition.skipAnimations);
	(isInstant || isSkipped) && makeAnimationInstant(base);
	base.allowFlatten = !transition.type && !transition.ease;
	fillAnimationDefaults(base);
	return {
		transition,
		base,
		isInstant,
		isSkipped,
		isLong: keyframes.length > 2,
		target: keyframes[1]
	};
}
/**
* The plan's easing as a function, made once for its values on the shared animation.
*/
function planEase(plan) {
	if (!("ease" in plan)) {
		const { ease } = plan.base;
		plan.ease = /* @__PURE__ */ isEasingArray(ease) ? ease : easingDefinitionToFunction(ease);
	}
	return plan.ease;
}
function getPlan(ref, name, transition, keyframes, element) {
	const plans = ref.plans || (ref.plans = {});
	let plan = plans[name];
	if (!plan || !isSameTransition(plan.transition, transition) || plan.isLong !== keyframes.length > 2 || plan.target !== keyframes[1] && (plan.target === 0 || keyframes[1] === 0) || plan.base.element?.shouldSkipAnimations !== element?.shouldSkipAnimations) plan = plans[name] = makePlan(name, transition, keyframes, element);
	return plan;
}
/**
* WAAPI timing and keyframe easing for a value. A tween's is made once
* for its plan. A generator's depends on the value's own keyframes and
* velocity.
*/
function waapiTiming(options, ease) {
	const { type, repeat = 0, repeatType, pseudoElement } = options;
	let { duration = 300 } = options;
	if (isGenerator(type)) {
		/**
		* Without linear() to trace it with, WAAPI runs it as a tween.
		*/
		if (supportsLinearEasing()) ({duration, ease} = type.applyToOptions({ ...options }));
	} else if (type !== keyframes) return false;
	const easing = mapEasingToNativeEasing(ease === "anticipate" || ease === "backInOut" || ease === "circInOut" ? easingDefinitionToFunction(ease) : ease, duration);
	const isArray = Array.isArray(easing);
	return [{
		duration,
		easing: isArray ? "linear" : easing,
		fill: "both",
		iterations: repeat + 1,
		direction: repeatType === "reverse" ? "alternate" : "normal",
		pseudoElement
	}, isArray ? easing : void 0];
}
/**
* Without a subject to read, the origin is the value's own, as the
* default keyframe resolver reads it, without making one. A value without
* one is set to its target, which its subscribers are told of.
*/
function resolveNow(target, value) {
	const keyframes = [...target];
	if (keyframes[0] === null) {
		const current = value.get();
		keyframes[0] = current ?? keyframes[keyframes.length - 1];
		current === void 0 && value.set(keyframes[0]);
	}
	fillWildcards(keyframes);
	return keyframes;
}
/**
* A spring from rest follows the same curve over any distance. Only when
* it's near and slow enough to stop depends on how far it moves. So it's
* made into an easing over the distance the value moves, which the values
* of a call that move as far, with the same spring, share. An element's
* transforms then compose into two keyframes rather than many sampled
* ones, which the browser parses slowly.
*/
function shareSpring(options, springs) {
	const { keyframes: keyframes$1 } = options;
	const distance = Math.abs(parseFloat(keyframes$1[1]) - parseFloat(keyframes$1[0])) || 100;
	const curve = [
		options.stiffness,
		options.damping,
		options.mass,
		options.duration,
		options.bounce,
		options.visualDuration,
		options.restDelta,
		options.restSpeed
	] + "";
	const id = curve + distance;
	if (!springs[id]) {
		const easing = createGeneratorEasing(options, distance, spring);
		springs[id] = {
			ease: easing.ease,
			duration: /* @__PURE__ */ secondsToMilliseconds(easing.duration),
			type: keyframes,
			curve
		};
	}
	Object.assign(options, springs[id]);
}
function resolve(track, parent, value, element, springs) {
	const { options } = track;
	const onResolved = (keyframes$1, finalKeyframe) => {
		const { name, type, velocity, delay } = options;
		/**
		* A value that can't animate between these keyframes is set to
		* its target.
		*/
		const canAnimateValue = canAnimate(keyframes$1, name, type, velocity);
		if (!canAnimateValue) {
			if (MotionGlobalConfig.instantAnimations || !delay) track.update(getFinalKeyframe(keyframes$1, options, finalKeyframe));
			keyframes$1[0] = keyframes$1[keyframes$1.length - 1];
			makeAnimationInstant(options);
			options.repeat = 0;
		}
		options.finalKeyframe = finalKeyframe;
		options.keyframes = keyframes$1;
		springs && canAnimateValue && shareSpring(options, springs);
		if (canAnimateValue && !track.composition && supportsBrowserAnimation(options)) {
			replaceTransitionType(options, keyframes);
			const { plan } = track;
			const timing = options.type === keyframes ? plan.waapi ?? (plan.waapi = waapiTiming(options, plan.base.ease)) : waapiTiming(options, plan.base.ease);
			if (track.isStopped || parent.isStopped) return;
			if (timing) try {
				return parent.pool(track, value.owner.current, timing);
			} catch {}
		}
		track.init();
	};
	const KeyframeResolver$1 = element && (element.KeyframeResolver || KeyframeResolver);
	if (KeyframeResolver$1) {
		const resolver = new KeyframeResolver$1(options.keyframes, onResolved, options.name, value, element);
		track.resolver = resolver;
		resolver.scheduleResolve();
	} else onResolved(resolveNow(options.keyframes, value));
}
/**
* Add a value to the caller's shared clock. Without one, give the
* value a clock of its own and start it here.
*/
var startValueAnimation = (shared, name, value, target, transition = {}, getComposition, element, composes, 
/**
* It carries on from an optimised appear animation, so it's never
* set straight to its target, and reads its origin from its value
* rather than the element.
*/
isHandoff) => (onComplete) => {
	const ref = shared || {};
	const valueTransition = getValueTransition(transition, name) || {};
	const keyframes = Array.isArray(target) ? target : [null, target];
	const plan = getPlan(ref, name, valueTransition, keyframes, element);
	const { base } = plan;
	/**
	* Delay inherits from the root transition, unlike the rest.
	*/
	const delay = plan.isSkipped ? 0 : -((transition.elapsed || 0) - /* @__PURE__ */ secondsToMilliseconds(valueTransition.delay || transition.delay || 0));
	/**
	* Support deprecated way to set initial value. Prefer keyframe
	* syntax.
	*/
	if (base.from !== void 0) keyframes[0] = base.from;
	/**
	* Set straight to the target, without an animation.
	*/
	if ((plan.isSkipped || plan.isInstant && !delay) && !isHandoff && value.get() !== void 0) {
		const finalKeyframe = getFinalKeyframe(keyframes, valueTransition);
		if (finalKeyframe !== void 0) {
			frame.update(() => {
				value.set(finalKeyframe);
				valueTransition.onUpdate?.(finalKeyframe);
				onComplete();
				valueTransition.onComplete?.();
			});
			return;
		}
	}
	const velocity = "velocity" in valueTransition ? valueTransition.velocity : value.getVelocity();
	/**
	* Transforms and other compositor values on an HTML element join
	* its group, which plays them in one WAAPI animation.
	*/
	const composition = getComposition?.(name, value, composes);
	const parent = ref.animation || (ref.animation = new MultiValueAnimation(base.driver));
	const parentOptions = parent.options;
	if (base.autoplay === false) parentOptions.autoplay = false;
	parentOptions.startTime ?? (parentOptions.startTime = base.startTime);
	/**
	* Then, or if it must start now, its origin is its value's.
	*/
	const resolveElement = isHandoff || base.isSync ? void 0 : element;
	const options = {
		...base,
		element: resolveElement,
		ease: composition ? base.ease : planEase(plan),
		keyframes,
		times: valueTransition.times,
		delay,
		velocity,
		motionValue: value
	};
	/**
	* A spring from rest is made into an easing once its keyframes
	* are read.
	*/
	const { type } = options;
	const springs = composition && (type === "spring" || type === spring) && !velocity && (ref.springs || (ref.springs = {}));
	const track = parent.add(options, value, plan, onComplete);
	track.composition = composition;
	resolve(track, parent, value, resolveElement, springs);
	shared || parent.start();
	return track;
};
// node_modules/motion-dom/dist/es/animation/utils/css-variables-conversion.mjs
/**
* Parse Framer's special CSS variable format into a CSS token and a fallback.
*
* ```
* `var(--foo, #fff)` => [`--foo`, '#fff']
* ```
*
* @param current
*/
var splitCSSVariableRegex = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
function parseCSSVariable(current) {
	const match = splitCSSVariableRegex.exec(current);
	if (!match) return [,];
	const [, token1, token2, fallback] = match;
	return [`--${token1 ?? token2}`, fallback];
}
function getVariableValue(current, element, depth = 1) {
	const [token, fallback] = parseCSSVariable(current);
	if (!token) return;
	const resolved = window.getComputedStyle(element).getPropertyValue(token);
	if (resolved) {
		const trimmed = resolved.trim();
		return isNumericalString(trimmed) ? parseFloat(trimmed) : trimmed;
	}
	return isCSSVariableToken(fallback) ? getVariableValue(fallback, element, depth + 1) : fallback;
}
// node_modules/motion-dom/dist/es/render/utils/keys-position.mjs
var positionalKeys = /* @__PURE__ */ (() => /* @__PURE__ */ new Set([
	"width",
	"height",
	"top",
	"left",
	"right",
	"bottom",
	...transformPropOrder
]))();
// node_modules/motion-dom/dist/es/render/utils/resolve-variants.mjs
function getValueState(visualElement) {
	const state = [{}, {}];
	visualElement?.values.forEach((value, key) => {
		state[0][key] = value.get();
		state[1][key] = value.getVelocity();
	});
	return state;
}
function resolveVariantFromProps(props, definition, custom, visualElement) {
	const resolveFunction = (def) => typeof def === "function" ? def(custom !== void 0 ? custom : props.custom, ...getValueState(visualElement)) : def;
	/**
	* Resolve a function, then a variant label (which the function may have
	* returned), then a function again as the label may point to one. The
	* final function can only return a target object.
	*/
	definition = resolveFunction(definition);
	if (typeof definition === "string") definition = props.variants && props.variants[definition];
	return resolveFunction(definition);
}
// node_modules/motion-dom/dist/es/render/utils/resolve-dynamic-variants.mjs
function resolveVariant(visualElement, definition, custom) {
	return resolveVariantFromProps(visualElement.getProps(), definition, custom, visualElement);
}
/**
* Exit variants resolve with AnimatePresence's custom, every other type
* with the element's own.
*/
var getTypeCustom = (visualElement, type) => type === "exit" ? visualElement.presenceContext?.custom : void 0;
// node_modules/motion-dom/dist/es/render/utils/is-keyframes-target.mjs
var isKeyframesTarget = (v) => {
	return Array.isArray(v);
};
// node_modules/motion-dom/dist/es/render/utils/setters.mjs
/**
* Set VisualElement's MotionValue, creating a new MotionValue for it if
* it doesn't exist.
*/
function setMotionValue(visualElement, key, value) {
	if (visualElement.hasValue(key)) visualElement.getValue(key).set(value);
	else visualElement.addValue(key, motionValue(value));
}
function resolveFinalValueInKeyframes(v) {
	return isKeyframesTarget(v) ? v[v.length - 1] || 0 : v;
}
function setTarget(visualElement, definition) {
	let { transitionEnd = {}, transition = {}, ...target } = resolveVariant(visualElement, definition) || {};
	target = {
		...target,
		...transitionEnd
	};
	for (const key in target) setMotionValue(visualElement, key, resolveFinalValueInKeyframes(target[key]));
}
// node_modules/motion-dom/dist/es/value/utils/is-motion-value.mjs
var isMotionValue = (value) => Boolean(value && value.getVelocity);
// node_modules/motion-dom/dist/es/value/will-change/is.mjs
function isWillChangeMotionValue(value) {
	return Boolean(isMotionValue(value) && value.add);
}
// node_modules/motion-dom/dist/es/value/will-change/add-will-change.mjs
function addValueToWillChange(visualElement, key) {
	const willChange = visualElement.getValue("willChange");
	/**
	* It could be that a user has set willChange to a regular MotionValue,
	* in which case we can't add the value to it.
	*/
	if (isWillChangeMotionValue(willChange)) return willChange.add(key);
	else if (!willChange && MotionGlobalConfig.WillChange) {
		const newWillChange = new MotionGlobalConfig.WillChange("auto");
		visualElement.addValue("willChange", newWillChange);
		newWillChange.add(key);
	}
}
// node_modules/motion-dom/dist/es/animation/optimized-appear/data-id.mjs
var optimizedAppearDataAttribute = "data-framer-appear-id";
// node_modules/motion-dom/dist/es/animation/optimized-appear/get-appear-id.mjs
function getOptimisedAppearId(visualElement) {
	return visualElement.props[optimizedAppearDataAttribute];
}
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element-target.mjs
var isBrowser$1 = typeof window !== "undefined";
/**
* Decide whether we should block this animation. Previously, we achieved this
* just by checking whether the key was listed in protectedKeys, but this
* posed problems if an animation was triggered by afterChildren and protectedKeys
* had been set to true in the meantime.
*/
function shouldBlockAnimation({ protectedKeys, needsAnimating }, key) {
	const shouldBlock = key in protectedKeys && !needsAnimating[key];
	needsAnimating[key] = false;
	return shouldBlock;
}
function animateTarget(visualElement, targetAndTransition, { delay = 0, transitionOverride, type } = {}) {
	let { transition, transitionEnd, ...target } = targetAndTransition;
	const defaultTransition = visualElement.getDefaultTransition();
	transition = transition ? resolveTransition(transition, defaultTransition) : defaultTransition;
	const reduceMotion = transition?.reduceMotion;
	const skipAnimations = transition?.skipAnimations;
	if (transitionOverride) transition = transitionOverride;
	const animations = [];
	/**
	* The values of this call share one clock. Those that carry on from
	* an optimised appear animation started when it did, so share another.
	*/
	const ref = {};
	const handoffRef = {};
	const animationTypeState = type && visualElement.animationState?.getState()[type];
	const path = transition?.path;
	if (path) path.animateValues ? path.animateValues((key) => visualElement.getValue(key, visualElement.latestValues[key] ?? 0), target, transition, delay, animations) : path.animateVisualElement?.(visualElement, target, transition, delay, animations);
	for (const key in target) {
		const value = visualElement.getValue(key, visualElement.latestValues[key] ?? null);
		const valueTarget = target[key];
		if (valueTarget === void 0 || animationTypeState && shouldBlockAnimation(animationTypeState, key)) continue;
		const valueTransition = {
			delay,
			...getValueTransition(animationTypeState?.out[key] || transition, key)
		};
		if (skipAnimations) valueTransition.skipAnimations = true;
		/**
		* If the value is already at the defined target, skip the animation.
		* We still re-assert the value via frame.update to take precedence
		* over any stale transitionEnd callbacks from previous animations.
		*/
		const currentValue = value.get();
		if (currentValue !== void 0 && !value.isAnimating() && !Array.isArray(valueTarget) && valueTarget === currentValue && !valueTransition.velocity) {
			frame.update(() => value.set(valueTarget));
			continue;
		}
		/**
		* If this is the first time a value is being animated, check
		* to see if we're handling off from an existing animation.
		*/
		let isHandoff = false;
		if (isBrowser$1 && window.MotionHandoffAnimation) {
			const appearId = getOptimisedAppearId(visualElement);
			if (appearId) {
				const startTime = window.MotionHandoffAnimation(appearId, key, frame);
				if (startTime !== null) {
					valueTransition.startTime = startTime;
					isHandoff = true;
				}
			}
		}
		addValueToWillChange(visualElement, key);
		const shouldReduceMotion = reduceMotion ?? visualElement.shouldReduceMotion;
		value.run(startValueAnimation(isHandoff ? handoffRef : ref, key, value, valueTarget, shouldReduceMotion && positionalKeys.has(key) ? { type: false } : valueTransition, getTransformComposition, visualElement, false, isHandoff));
		const animation = value.animation;
		if (animation) animations.push(animation);
	}
	ref.animation?.start();
	handoffRef.animation?.start();
	if (transitionEnd) {
		const applyTransitionEnd = () => frame.update(() => setTarget(visualElement, transitionEnd));
		if (animations.length) Promise.all(animations).then(applyTransitionEnd);
		else applyTransitionEnd();
	}
	return animations;
}
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element-variant.mjs
function animateVariant(visualElement, variant, options = {}) {
	const resolved = resolveVariant(visualElement, variant, getTypeCustom(visualElement, options.type));
	const transition = options.transitionOverride || (resolved?.transition ?? (visualElement.getDefaultTransition() || {}));
	const getAnimation = () => Promise.all(resolved ? animateTarget(visualElement, resolved, options) : []);
	const getChildAnimations = (delay = 0) => {
		const { variantChildren } = visualElement;
		const { delayChildren = 0, staggerChildren, staggerDirection } = transition;
		const animations = [];
		/**
		* The children's document order, sorted once for all of them, and
		* only if a delay depends on it.
		*/
		const order = variantChildren && (typeof delayChildren === "function" || staggerChildren) && getChildOrder(variantChildren);
		variantChildren?.forEach((child) => {
			child.notify("AnimationStart", variant);
			animations.push(animateVariant(child, variant, {
				...options,
				delay: delay + (typeof delayChildren === "function" ? 0 : delayChildren) + calcChildStagger(variantChildren, child, delayChildren, staggerChildren, staggerDirection, order || void 0)
			}).then(() => child.notify("AnimationComplete", variant)));
		});
		return Promise.all(animations);
	};
	/**
	* when: "beforeChildren" | "afterChildren" runs this element's animation
	* and its children's in sequence.
	*/
	const { when } = transition;
	return when ? when === "beforeChildren" ? getAnimation().then(() => getChildAnimations()) : getChildAnimations().then(getAnimation) : Promise.all([getAnimation(), getChildAnimations(options.delay)]);
}
// node_modules/motion-dom/dist/es/animation/interfaces/visual-element.mjs
function animateVisualElement(visualElement, definition, options = {}) {
	visualElement.notify("AnimationStart", definition);
	return (Array.isArray(definition) ? Promise.all(definition.map((variant) => animateVariant(visualElement, variant, options))) : typeof definition === "string" ? animateVariant(visualElement, definition, options) : Promise.all(animateTarget(visualElement, resolveVariant(visualElement, definition, options.custom), options))).then(() => {
		visualElement.notify("AnimationComplete", definition);
	});
}
// node_modules/motion-dom/dist/es/value/types/auto.mjs
/**
* ValueType for "auto"
*/
var auto = {
	test: (v) => v === "auto",
	parse: (v) => v
};
// node_modules/motion-dom/dist/es/value/types/test.mjs
/**
* Tests a provided value against a ValueType
*/
var testValueType = (v) => (type) => type.test(v);
// node_modules/motion-dom/dist/es/value/types/dimensions.mjs
/**
* A list of value types commonly used for dimensions
*/
var dimensionValueTypes = [
	number,
	px,
	percent,
	degrees,
	vw,
	vh,
	auto
];
/**
* Tests a dimensional value against the list of dimension ValueTypes
*/
var findDimensionValueType = (v) => dimensionValueTypes.find(testValueType(v));
// node_modules/motion-dom/dist/es/animation/keyframes/utils/is-none.mjs
function isNone(value) {
	if (typeof value === "number") return value === 0;
	else if (value !== null) return value === "none" || value === "0" || isZeroValueString(value);
	else return true;
}
// node_modules/motion-dom/dist/es/animation/keyframes/utils/make-none-animatable.mjs
/**
* If we encounter keyframes like "none" or "0" and we also have keyframes like
* "#fff" or "200px 200px" we want to find a keyframe to serve as a template for
* the "none" keyframes. In this case "#fff" or "200px 200px" - then these get turned into
* zero equivalents, i.e. "#fff0" or "0px 0px".
*/
var invalidTemplates = /* @__PURE__ */ new Set([
	"auto",
	"none",
	"0"
]);
function makeNoneKeyframesAnimatable(unresolvedKeyframes, noneKeyframeIndexes, name) {
	let i = 0;
	let animatableTemplate = void 0;
	while (i < unresolvedKeyframes.length && !animatableTemplate) {
		const keyframe = unresolvedKeyframes[i];
		if (typeof keyframe === "string" && !invalidTemplates.has(keyframe) && hasComplexValues(keyframe)) animatableTemplate = unresolvedKeyframes[i];
		i++;
	}
	if (animatableTemplate && name) for (const noneIndex of noneKeyframeIndexes) {
		/**
		* A zero-valued template like "0%" is already its own
		* animatable none, so there's nothing to derive.
		*/
		if (unresolvedKeyframes[noneIndex] === animatableTemplate) continue;
		unresolvedKeyframes[noneIndex] = getAnimatableNone(name, animatableTemplate);
	}
}
// node_modules/motion-dom/dist/es/animation/keyframes/DOMKeyframesResolver.mjs
var DOMKeyframesResolver = class extends KeyframeResolver {
	/**
	* Passes isAsync to the base constructor rather than setting it as a
	* class field, which would compile to a constructor that spreads
	* `arguments` into super(). That spread is slow in the interpreter,
	* and animate() constructs one resolver per value.
	*/
	constructor(unresolvedKeyframes, onComplete, name, motionValue, element) {
		super(unresolvedKeyframes, onComplete, name, motionValue, element, true);
	}
	/**
	* Keyframes that don't need reading from the DOM, or measuring,
	* resolve straight away rather than in the frame loop's batched read.
	*/
	scheduleResolve() {
		if (this.canReadNow()) {
			this.readKeyframes();
			if (!this.needsMeasurement) return this.complete();
		}
		super.scheduleResolve();
	}
	canReadNow() {
		const { unresolvedKeyframes, element, motionValue } = this;
		const origin = unresolvedKeyframes[0] ?? motionValue?.get();
		if (!element?.current || origin === void 0) return false;
		for (let i = 0; i < unresolvedKeyframes.length; i++) if (containsCSSVariable(i ? unresolvedKeyframes[i] : origin)) return false;
		return true;
	}
	readKeyframes() {
		const { unresolvedKeyframes, element, name } = this;
		if (!element?.current) return;
		super.readKeyframes();
		/**
		* If any keyframe is a CSS variable, we need to find its value by sampling the element
		*/
		for (let i = 0; i < unresolvedKeyframes.length; i++) {
			let keyframe = unresolvedKeyframes[i];
			if (typeof keyframe === "string") {
				keyframe = keyframe.trim();
				if (isCSSVariableToken(keyframe)) {
					const resolved = getVariableValue(keyframe, element.current);
					if (resolved !== void 0) unresolvedKeyframes[i] = resolved;
					if (i === unresolvedKeyframes.length - 1) this.finalKeyframe = keyframe;
				}
			}
		}
		/**
		* Resolve "none" values. We do this potentially twice - once before and once after measuring keyframes.
		* This could be seen as inefficient but it's a trade-off to avoid measurements in more situations, which
		* have a far bigger performance impact.
		*/
		this.resolveNoneKeyframes();
		/**
		* Check to see if unit type has changed. If so schedule jobs that will
		* temporarily set styles to the destination keyframes.
		* Skip if we have more than two keyframes or this isn't a positional value.
		* TODO: We can throw if there are multiple keyframes and the value type changes.
		*/
		if (!positionalKeys.has(name) || unresolvedKeyframes.length !== 2) return;
		const [origin, target] = unresolvedKeyframes;
		if (typeof origin === "number" && typeof target === "number") return;
		const originType = findDimensionValueType(origin);
		const targetType = findDimensionValueType(target);
		if (containsCSSVariable(origin) !== containsCSSVariable(target) && positionalValues[name]) {
			this.needsMeasurement = true;
			return;
		}
		/**
		* Either we don't recognise these value types or we can animate between them.
		*/
		if (originType === targetType) return;
		/**
		* If both values are numbers or pixels, we can animate between them by
		* converting them to numbers.
		*/
		if (isNumOrPxType(originType) && isNumOrPxType(targetType)) for (let i = 0; i < unresolvedKeyframes.length; i++) {
			const value = unresolvedKeyframes[i];
			if (typeof value === "string") unresolvedKeyframes[i] = parseFloat(value);
		}
		else if (positionalValues[name])
 /**
		* Else, the only way to resolve this is by measuring the element.
		*/
		this.needsMeasurement = true;
	}
	resolveNoneKeyframes() {
		const { unresolvedKeyframes, name } = this;
		const noneKeyframeIndexes = [];
		for (let i = 0; i < unresolvedKeyframes.length; i++) if (unresolvedKeyframes[i] === null || isNone(unresolvedKeyframes[i])) noneKeyframeIndexes.push(i);
		if (noneKeyframeIndexes.length) makeNoneKeyframesAnimatable(unresolvedKeyframes, noneKeyframeIndexes, name);
	}
	measure() {
		const { element, name } = this;
		return positionalValues[name](window.getComputedStyle(element.current), () => element.measureViewportBox());
	}
	measureInitialState() {
		const { element, unresolvedKeyframes, name } = this;
		if (!element?.current) return;
		if (name === "height") this.suspendedScrollY = window.pageYOffset;
		this.measuredOrigin = this.measure();
		unresolvedKeyframes[0] = this.measuredOrigin;
		const measureKeyframe = unresolvedKeyframes[unresolvedKeyframes.length - 1];
		if (measureKeyframe !== void 0) this.motionValue?.jump(measureKeyframe, false);
	}
	measureEndState() {
		const { element, unresolvedKeyframes } = this;
		if (!element?.current) return;
		this.motionValue?.jump(this.measuredOrigin, false);
		const finalKeyframeIndex = unresolvedKeyframes.length - 1;
		const finalKeyframe = unresolvedKeyframes[finalKeyframeIndex];
		unresolvedKeyframes[finalKeyframeIndex] = this.measure();
		if (finalKeyframe !== null && this.finalKeyframe === void 0) this.finalKeyframe = finalKeyframe;
		this.resolveNoneKeyframes();
	}
};
// node_modules/motion-dom/dist/es/animation/waapi/accelerate.mjs
/**
* Play a style of an element with a WAAPI animation that the config's
* factory links to a timeline. Set as the `bind` of an accelerate config,
* so only the code that makes those configs carries it.
*/
function bindAccelerate(element, name, config) {
	const { factory, keyframes, times, ease, duration } = config;
	/**
	* The factory links this to a scroll timeline, so it only needs
	* the part of the playback controls that linking calls.
	*/
	const ms = /* @__PURE__ */ secondsToMilliseconds(duration);
	/**
	* A config's easing is a function, a list of them or nothing, so
	* this doesn't need the map of every easing definition.
	*/
	const toEasing = (easingFunction) => easingFunction && supportsLinearEasing() ? generateLinearEasing(easingFunction, ms) : "ease-out";
	const perKeyframe = Array.isArray(ease);
	const easing = perKeyframe ? ease.map(toEasing) : toEasing(ease);
	const frames = {
		[name]: keyframes,
		offset: times
	};
	if (perKeyframe) frames.easing = easing;
	const waapi = animateStyle(element, frames, {
		duration: ms,
		easing: perKeyframe ? "linear" : easing,
		fill: "both"
	});
	waapi.onfinish = () => {
		setStyle(element, name, keyframes[keyframes.length - 1]);
		waapi.cancel();
	};
	const animation = {
		attachTimeline({ timeline, onAttach, observe }) {
			waapi.onfinish = null;
			if (timeline && supportsScrollTimeline()) {
				waapi.timeline = timeline;
				onAttach?.(waapi);
				return noop;
			}
			return observe(animation);
		},
		pause: () => waapi.pause(),
		set time(newTime) {
			waapi.currentTime = /* @__PURE__ */ secondsToMilliseconds(newTime);
		},
		iterationDuration: duration,
		cancel() {
			waapi.onfinish = null;
			try {
				waapi.cancel();
			} catch (e) {}
		}
	};
	notifyAnimationStart(animation, {
		element,
		name,
		keyframes,
		times,
		ease,
		duration: ms
	});
	const cleanup = factory(animation);
	return () => {
		cleanup();
		animation.cancel();
	};
}
// node_modules/motion-dom/dist/es/render/store.mjs
/**
* The node that owns each DOM element: the VisualElement of a motion
* component, or the node `animate()`, `styleEffect()` and gestures made
* for it. There's one per element, so they all share its values.
*/
var nodeStore = /* @__PURE__ */ new WeakMap();
// node_modules/motion-dom/dist/es/utils/is-html-element.mjs
/**
* Checks if an element is an HTML element in a way
* that works across iframes
*/
function isHTMLElement(element) {
	return isObject(element) && "offsetHeight" in element && !("ownerSVGElement" in element);
}
// node_modules/motion-dom/dist/es/utils/is-svg-element.mjs
/**
* Checks if an element is an SVG element in a way
* that works across iframes
*/
function isSVGElement(element) {
	return isObject(element) && "ownerSVGElement" in element;
}
// node_modules/motion-dom/dist/es/scope/active.mjs
var activeScope = {};
/**
* Register `cleanup` with the active scope, if there is one, so stopping
* the scope also runs it.
*/
function addToScope(cleanup) {
	activeScope.current?.add(cleanup);
	return cleanup;
}
/**
* Bind `callback` to the active scope, so anything it starts later (for
* instance an animation in an `inView()` callback) is collected too.
*/
var bindToScope = (callback) => activeScope.current ? activeScope.current.bind(callback) : callback;
// node_modules/motion-dom/dist/es/utils/resolve-elements.mjs
function resolveElements(elementOrSelector, scope, selectorCache) {
	if (elementOrSelector == null) return [];
	if (elementOrSelector instanceof EventTarget) return [elementOrSelector];
	else if (typeof elementOrSelector === "string") {
		const root = scope ? scope.current : activeScope.current?.root || document;
		const elements = selectorCache?.[elementOrSelector] ?? root.querySelectorAll(elementOrSelector);
		return elements ? Array.from(elements) : [];
	}
	return Array.from(elementOrSelector).filter((element) => element != null);
}
// node_modules/motion-dom/dist/es/projection/geometry/models.mjs
var createAxis = () => ({
	min: 0,
	max: 0
});
var createBox = () => ({
	x: createAxis(),
	y: createAxis()
});
// node_modules/motion-dom/dist/es/node/MotionNode.mjs
var noProps = {};
var batches = /* @__PURE__ */ new Map();
function getBatch(step) {
	let batch = batches.get(step);
	if (!batch) {
		const created = {
			nodes: [],
			flush: () => {
				const { nodes } = created;
				created.nodes = [];
				for (let i = 0; i < nodes.length; i++) nodes[i].flush();
				/**
				* Nodes scheduled while flushing are the next batch,
				* which runs in the next frame.
				*/
				created.nodes.length && step(created.flush);
			}
		};
		batches.set(step, batch = created);
	}
	return batch;
}
/**
* The motion values of one subject (an element, a Three.js object, any
* object) and the functions that write them to it.
*
* Renders are atomic: each key has a function that writes it, and a
* change to a value schedules only that function. Keys that write the
* same thing (`x` and `scale` both write `transform`) share a function,
* which runs once per frame.
*
* Every write reads from `latestValues`, so a key can be given a value
* without a motion value and rendered with `render()`.
*/
var MotionNode = class {
	/**
	* @param step - The frameloop step writes are scheduled in. Defaults
	* to `frame.render`. Nodes that feed a render loop running in
	* `frame.render` (GPU scenes) should write in `frame.preRender`.
	* @param isSync - During a frame, write each change as it's made
	* rather than in `step`, for subjects a write can't make the browser
	* lay out, like plain objects and 3D scenes. Outside a frame, changes
	* still wait for `step`.
	*/
	constructor(step = frame.render, isSync) {
		this.step = step;
		this.isSync = isSync;
		/**
		* The subject, or null if the node isn't mounted to one yet.
		*/
		this.current = null;
		/**
		* The latest value of each key. This is what gets written.
		*/
		this.latestValues = {};
		/**
		* The motion values bound to this node.
		*/
		this.values = /* @__PURE__ */ new Map();
		this.bindings = {};
		/**
		* Writes scheduled for the next flush, usually one or two. Tracked
		* with a count rather than truncating the array so no backing store
		* is reallocated every frame.
		*/
		this.pending = [];
		/**
		* @internal
		*/
		this.numPending = 0;
		this.batch = getBatch(step);
	}
	/**
	* Bind `value` to `name`, writing it with `render` whenever it changes.
	*
	* @param render - Writes to the subject. Reads `latestValues`, or the
	* motion value itself. Keys that write the same thing pass the same
	* function, marked `shared`.
	*/
	set(name, value, render) {
		this.unbind(name);
		/**
		* Declared here, not beside the listener that uses them, as a
		* block with captured variables is allocated per call.
		*/
		const { latestValues, isSync, onChange: notify } = this;
		/**
		* The listener is in the literal so bindings share one shape.
		*/
		const binding = {
			render,
			value,
			onChange: void 0
		};
		this.bindings[name] = binding;
		if (value) {
			this.values.set(name, value);
			/**
			* Values created ahead of a DOM read start out undefined
			* and have nothing to render until they're set.
			*/
			const latest = value.get();
			if (latest !== void 0) {
				latestValues[name] = latest;
				render && !this.isSilent && this.schedule(render);
			}
			value.addChangeSubscriber(binding.onChange = (v) => {
				/**
				* A write made as the value changes is given the
				* value, so it isn't kept in latestValues: with
				* many subjects, that is one more object to touch
				* for each change.
				*/
				if (isSync && frameData.isProcessing) render?.(v);
				else {
					latestValues[name] = v;
					notify?.call(this, name);
					render && this.schedule(render);
				}
			});
		} else if (render) this.schedule(render);
		/**
		* Stops writing the key. Its latest value stays, as what was
		* last written to the subject does. A later set() of the same
		* name has already removed this binding, so leave the one that
		* replaced it.
		*/
		return () => {
			if (this.bindings[name] === binding) {
				this.unbind(name);
				this.values.delete(name);
			}
		};
	}
	unbind(name) {
		const binding = this.bindings[name];
		if (!binding) return;
		const { render } = binding;
		this.stop(binding);
		/**
		* A write shared with other keys runs again without this one,
		* e.g. `transform` is written without `x`. Any other write is
		* cancelled.
		*/
		if (render) {
			if (render.shared) this.schedule(render);
			else {
				const { pending } = this;
				for (let i = 0; i < this.numPending; i++) if (pending[i] === render) pending[i] = pending[--this.numPending];
			}
		}
		this.bindings[name] = void 0;
	}
	/**
	* Stop a binding listening to its value.
	*/
	stop({ value, onChange, stop }) {
		onChange && value.removeChangeSubscriber(onChange);
		stop?.();
	}
	/**
	* Bind a key to the subject, with the motion value it has, if any.
	*/
	bindValue(name, value) {
		this.bind ? this.bind(this.current, this, name, value) : this.set(name, value);
	}
	/**
	* Add a motion value and bind it to the subject, if there is one.
	* A value that starts undefined (it's read from the subject when it
	* animates) leaves the key's latest value in place.
	*/
	addValue(name, value) {
		if (value === this.values.get(name)) return;
		/**
		* Binding a value also keeps it and its latest value, so
		* that's only done here when there's no subject to bind to.
		*/
		if (this.current) return this.bindValue(name, value);
		this.unbind(name);
		this.values.set(name, value);
		const latest = value.get();
		if (latest !== void 0) this.latestValues[name] = latest;
	}
	/**
	* Remove a motion value and what binds it to the subject.
	*/
	removeValue(name) {
		this.unbind(name);
		this.values.delete(name);
		delete this.latestValues[name];
	}
	getValue(name, defaultValue) {
		let value = this.values.get(name);
		if (!value && defaultValue !== void 0) {
			value = motionValue(defaultValue ?? this.getDefaultValue?.(name), { owner: this });
			this.addValue(name, value);
		}
		return value;
	}
	/**
	* The current value of a key, read from the subject if the node has
	* never been given one.
	*/
	readValue(name, target) {
		return this.latestValues[name] ?? (this.current && this.read?.(this.current, name, target));
	}
	queue(render) {
		const { pending, numPending } = this;
		for (let i = 0; i < numPending; i++) if (pending[i] === render) return;
		pending[this.numPending++] = render;
	}
	/**
	* Have the node flushed in its step. `immediate`, so a flush asked
	* for by something else in the same step runs in this frame.
	*/
	requestFlush() {
		if (this.isScheduled) return;
		this.isScheduled = true;
		const { batch } = this;
		batch.nodes.length || this.step(batch.flush, false, true);
		batch.nodes.push(this);
	}
	schedule(render) {
		this.requestFlush();
		this.queue(render);
	}
	/**
	* Run the pending writes. Resetting the count first means a write
	* scheduled while flushing lands in the next frame, as with the
	* frameloop itself.
	*/
	flush() {
		this.isScheduled = false;
		if (this.isAllPending) {
			this.isAllPending = false;
			this.queueAll();
		}
		const { pending, numPending } = this;
		this.numPending = 0;
		for (let i = 0; i < numPending; i++) pending[i]();
	}
	/**
	* Queue every key that has a value, or with `test`, those it passes.
	* One that hasn't been read from the subject yet has nothing to
	* write, and writing first could change what is read.
	*/
	queueAll(test) {
		const { bindings, latestValues } = this;
		for (const name in bindings) {
			const render = bindings[name]?.render;
			render && latestValues[name] !== void 0 && (!test || test(name)) && this.queue(render);
		}
	}
	/**
	* Write every key now, e.g. so the subject can be measured.
	*/
	render() {
		if (!this.current) return;
		this.isAllPending = true;
		this.flush();
	}
	measureViewportBox() {
		return createBox();
	}
	getProps() {
		return noProps;
	}
};
// node_modules/motion-dom/dist/es/effects/style/index.mjs
/**
* A write function every key of a kind shares, e.g. each independent
* transform writes `transform`. Made once per node.
*/
var sharedRender = (node, name, create) => {
	const shared = node.shared || (node.shared = {});
	return shared[name] || (shared[name] = Object.assign(create(), { shared: true }));
};
/**
* SVG lengths that are CSS properties. Written as attributes they stay
* unitless, but as styles they need a unit: Firefox drops `cx: 10`.
*/
var svgLength = /^(c[xy]|r[xy]?)$/;
/**
* A latest value in its default unit, e.g. `originX: 50` -> `"50%"`.
*/
var styleValue = (node, key) => getValueAsType(node.latestValues[key], numberValueTypes[key] || (svgLength.test(key) ? px : void 0));
/**
* The transforms record a transformTemplate is given. Without a
* template nothing is written to it.
*/
var noTemplateTransforms = {};
/**
* The function that writes `transform` from the node's independent
* transforms (`x`, `scale` etc).
*/
var getTransformRender = (element, node, key) => {
	const render = sharedRender(node, "transform", () => {
		/**
		* The transforms bound to this node, in the order they're
		* written, so each write visits these rather than every
		* transform there is. A component can also set a latest value
		* without binding it, so it visits them all.
		*/
		const keys = [];
		const isAnimating = (key) => node.values?.get(key)?.isAnimating();
		const order = node.scheduleRender ? void 0 : keys;
		const { style } = element;
		/**
		* An SVG element's transforms are relative to its own box, with
		* the origin at its centre, as an HTML element's are.
		*/
		const isSVG = element.ownerSVGElement !== void 0 && element.tagName !== "svg";
		const render = () => {
			transformGroups.get(element)?.check();
			const { latestValues } = node;
			/**
			* A `transform` value is written as any other style, and
			* takes the place of one built from independent
			* transforms.
			*/
			if (latestValues.transform) return;
			const { transformTemplate } = node.getProps();
			const transform = buildTransform(latestValues, transformTemplate ? {} : noTemplateTransforms, transformTemplate, order);
			/**
			* Passing through its defaults mid-animation, a transform
			* is kept, as none would stop the element being a
			* containing block, and starting again changes layout
			* each time. Once it ends, none is written.
			*/
			const isHeld = transform === "none" && style.transform && style.transform !== "none" && keys.some(isAnimating);
			style.transform = isHeld ? "translateX(0px)" : transform;
			/**
			* An animation can end without writing again, e.g. a
			* WAAPI one that sets its final value before it completes.
			* Check again next frame, so none is written once it ends.
			*/
			isHeld && node.schedule?.(render);
			if (isSVG) {
				style.transformOrigin || (style.transformOrigin = "50% 50%");
				style.transformBox || (style.transformBox = latestValues.transformBox || node.getProps().style?.transformBox || "fill-box");
			}
		};
		return Object.assign(render, { keys });
	});
	/**
	* Keep the bound transforms in the order they're written.
	*/
	const { keys } = render;
	const order = key ? transformPropOrder.indexOf(key) : -1;
	if (order >= 0 && !keys.includes(key)) {
		let i = keys.length;
		while (i && transformPropOrder.indexOf(keys[i - 1]) > order) i--;
		keys.splice(i, 0, key);
	}
	return render;
};
/**
* The function that writes `key` to an element's style.
*/
var getStyleRender = (element, node, key) => transformProps.has(key) ? getTransformRender(element, node, key) : key.startsWith("origin") ? sharedRender(node, "origin", () => () => {
	element.style.transformOrigin = `${styleValue(node, "originX") ?? "50%"} ${styleValue(node, "originY") ?? "50%"} ${styleValue(node, "originZ") ?? 0}`;
}) : getValueRender(element, node, key);
/**
* The function that writes a style or a CSS variable.
*/
var getValueRender = (element, node, key) => {
	/**
	* A style animating on the main thread repaints the element every
	* frame. Count it, as with too many such elements, transforms cost
	* less on the main thread than on the compositor. A CSS variable is
	* never composited.
	*/
	const isComposited = acceleratedValues.has(key);
	return () => {
		if (!isComposited) {
			const value = node.values?.get(key);
			value?.isAnimating() && repaintHook.mark?.(element, value);
		}
		setStyle(element, key, styleValue(node, key));
	};
};
var addStyleValue = (element, node, key, value) => node.set(key, value, getStyleRender(element, node, key));
/**
* Reads the current value of a style from the element, as the initial
* keyframe when `animate()` targets an element via this effect. Transforms
* are parsed out of the computed matrix; everything else is the computed
* style. Units aren't converted to match the target keyframes. A style
* the browser can't report is 0, as a VisualElement reports it.
*/
var readStyleValue = (element, key) => {
	if (transformProps.has(key)) return readTransformValue(element, key);
	const computedStyle = getComputedStyle(element);
	const value = isCSSVar(key) ? computedStyle.getPropertyValue(key) : computedStyle[key];
	return typeof value === "string" && value.trim() || 0;
};
// node_modules/motion-dom/dist/es/render/dom/utils/camel-to-dash.mjs
function camelToDash(str) {
	return str.replace(/([A-Z])/g, (match) => `-${match.toLowerCase()}`);
}
// node_modules/motion-dom/dist/es/render/svg/utils/build-attrs.mjs
/**
* Values rendered via style rather than as attributes. This must include
* every value WAAPI can accelerate, as WAAPI writes its final value to
* style, which would otherwise override later attribute writes.
*/
var cssStyleProperties = [
	"transform",
	"opacity",
	"clipPath",
	"filter",
	"offsetDistance",
	"offsetPath",
	"offsetRotate",
	"offsetAnchor"
];
// node_modules/motion-dom/dist/es/effects/attr/index.mjs
function canSetAsProperty(element, name) {
	if (!(name in element)) return false;
	const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), name) || Object.getOwnPropertyDescriptor(element, name);
	return descriptor && typeof descriptor.set === "function";
}
/**
* The function that writes `key` as an attribute.
*
* `name` is the attribute written when it differs from the key the value
* is stored under, e.g. `attrX` -> `x`. Numbers take the attribute's
* default unit (`x: 100` -> `"100px"`), as they do when key and name match.
*/
var getAttrRender = (element, { latestValues }, key, name = key) => {
	const isProp = canSetAsProperty(element, name);
	if (!isProp && (name.startsWith("data") || name.startsWith("aria"))) name = camelToDash(name);
	const type = numberValueTypes[key] || numberValueTypes[name];
	/**
	* Set attribute directly via property if available
	*/
	return isProp ? () => {
		element[name] = getValueAsType(latestValues[key], numberValueTypes[key]);
	} : () => {
		const v = getValueAsType(latestValues[key], type);
		if (v === null || v === void 0) element.removeAttribute(name);
		else element.setAttribute(name, String(v));
	};
};
// node_modules/motion-dom/dist/es/effects/svg/index.mjs
/**
* Whether `key` is written to an SVG element's style whatever the
* browser supports as a CSS property.
*/
var isSVGStyle = (key) => transformProps.has(key) || key.startsWith("origin") || isCSSVar(key);
/**
* The function that writes `key` to an SVG element. It's a style if the
* browser has it as a CSS property, and an attribute otherwise.
*/
var getSVGValueRender = (element, node, key) => {
	const { latestValues } = node;
	/**
	* pathLength, pathSpacing and pathOffset are a dash pattern on a
	* path normalised to a length of 1. Unitless, as Safari scales px
	* values when the page is zoomed.
	*/
	if (key.startsWith("path") && !transformProps.has(key)) return key === "pathOffset" ? () => {
		element.setAttribute("pathLength", "1");
		element.setAttribute("stroke-dashoffset", `${-latestValues.pathOffset}`);
	} : sharedRender(node, "dash", () => () => {
		const { pathLength = 1, pathSpacing } = latestValues;
		element.setAttribute("pathLength", "1");
		element.setAttribute("stroke-dasharray", `${pathLength} ${pathSpacing ?? 1 - Number(pathLength)}`);
	});
	if (key.startsWith("attr")) return getAttrRender(element, node, key, convertAttrKey(key));
	if (key === "d")
 /**
	* `d` is a CSS property in Chrome and Firefox, but only as
	* `path(...)`, so path data goes to the attribute, taken out of
	* `path(...)` if it's written that way. Path data itself has no
	* quotes or brackets.
	*/
	return () => {
		const d = latestValues.d?.replace(/path\(|["')]/g, "");
		d === void 0 ? element.removeAttribute(key) : element.setAttribute(key, d);
	};
	/**
	* Transforms and origins aren't CSS properties (bar `x`/`y` in some
	* browsers), so check them by name rather than `key in element.style`.
	* `offset` is a CSS property for motion paths, but on a gradient
	* stop it's the attribute.
	*/
	return (isSVGStyle(key) || key in element.style && !(key === "offset" && element.tagName === "stop") ? getStyleRender : getAttrRender)(element, node, key);
};
var addSVGValue = (element, node, key, value) => node.set(key, value, getSVGValueRender(element, node, key));
/**
* Reads the current value of `key` from an SVG element as the origin of
* an animation: transforms start from their defaults, CSS variables and
* the few CSS-only properties come from computed style, falling back to
* the attribute when that's empty (e.g. the element isn't rendered), and
* everything else is read from the attribute, dash-cased (`strokeWidth`
* -> `stroke-width`) or, failing that, as written (`baseFrequency`).
*/
var readSVGValue = (element, key) => {
	if (transformProps.has(key)) return numberValueTypes[key]?.default || 0;
	if (isCSSVar(key) || cssStyleProperties.includes(key)) return readStyleValue(element, key) || element.getAttribute(camelToDash(key)) || 0;
	key = convertAttrKey(key);
	return element.getAttribute(camelToDash(key)) ?? element.getAttribute(key) ?? void 0;
};
function convertAttrKey(key) {
	return key.replace(/^attr([A-Z])/, (_, firstChar) => firstChar.toLowerCase());
}
// node_modules/motion-dom/dist/es/projection/geometry/conversion.mjs
/**
* Bounding boxes tend to be defined as top, left, right, bottom. For various operations
* it's easier to consider each axis individually. This function returns a bounding box
* as a map of single-axis min/max values.
*/
function convertBoundingBoxToBox({ top, left, right, bottom }) {
	return {
		x: {
			min: left,
			max: right
		},
		y: {
			min: top,
			max: bottom
		}
	};
}
/**
* Applies a TransformPoint function to a bounding box. TransformPoint is usually a function
* provided by Framer to allow measured points to be corrected for device scaling. This is used
* when measuring DOM elements and DOM event points.
*/
function transformBoxPoints(point, transformPoint) {
	if (!transformPoint) return point;
	const topLeft = transformPoint({
		x: point.left,
		y: point.top
	});
	const bottomRight = transformPoint({
		x: point.right,
		y: point.bottom
	});
	return {
		top: topLeft.y,
		left: topLeft.x,
		bottom: bottomRight.y,
		right: bottomRight.x
	};
}
// node_modules/motion-dom/dist/es/projection/utils/measure-viewport-box.mjs
/**
* In its own file so that code without layout animations doesn't share a
* module, and so a chunk, with the projection geometry.
*/
function measureViewportBox(instance, transformPoint) {
	return convertBoundingBoxToBox(transformBoxPoints(instance.getBoundingClientRect(), transformPoint));
}
// node_modules/motion-dom/dist/es/frameloop/microtask.mjs
var microtaskBatcher = /* @__PURE__ */ createRenderBatcher(queueMicrotask, false);
var microtask = /* @__PURE__ */ (() => microtaskBatcher.schedule)();
var cancelMicrotask = /* @__PURE__ */ (() => microtaskBatcher.cancel)();
// node_modules/motion-dom/dist/es/projection/styles/scale-correction.mjs
var scaleCorrectors = {};
// node_modules/motion-dom/dist/es/value/utils/resolve-motion-value.mjs
/**
* If the provided value is a MotionValue, this returns the actual value, otherwise just the value itself
*/
function resolveMotionValue(value) {
	return isMotionValue(value) ? value.get() : value;
}
// node_modules/motion-dom/dist/es/value/utils/as-number.mjs
var asNumber = (v) => typeof v === "number" ? v : parseFloat(v);
// node_modules/motion-dom/dist/es/events/add-dom-event.mjs
function addDomEvent(target, eventName, handler, options = { passive: true }) {
	target.addEventListener(eventName, handler, options);
	return () => target.removeEventListener(eventName, handler, options);
}
// node_modules/motion-dom/dist/es/projection/node/root.mjs
var rootProjectionNode = { current: void 0 };
// node_modules/motion-dom/dist/es/render/utils/reduced-motion/state.mjs
var prefersReducedMotion = { current: null };
var hasReducedMotionListener = { current: false };
// node_modules/motion-dom/dist/es/render/utils/reduced-motion/index.mjs
var isBrowser = typeof window !== "undefined";
function initPrefersReducedMotion() {
	hasReducedMotionListener.current = true;
	if (!isBrowser) return;
	if (window.matchMedia) {
		const motionMediaQuery = window.matchMedia("(prefers-reduced-motion)");
		const setReducedMotionPreferences = () => prefersReducedMotion.current = motionMediaQuery.matches;
		motionMediaQuery.addEventListener("change", setReducedMotionPreferences);
		setReducedMotionPreferences();
	} else prefersReducedMotion.current = false;
}
// node_modules/motion-dom/dist/es/animation/FollowAnimation.mjs
/**
* Every running follower ticks from this one frame callback.
*/
var active = /* @__PURE__ */ new Set();
var tickAll = ({ timestamp }) => {
	active.forEach((animation) => animation.tick(timestamp));
};
/**
* A lean animation for values that follow a target (`followValue`,
* `springValue`): a single numeric generator, retargeted in place as
* the target moves and ticked from a frame callback shared by every
* follower. Only implements the controls `MotionValue.animation`
* exposes. Repeat options are ignored: a follower only ever heads for
* its latest target.
*/
var FollowAnimation = class extends WithPromise {
	constructor(options) {
		super();
		this.state = "idle";
		/** @internal */
		this.startTime = 0;
		this.currentTime = 0;
		/**
		* Whether the first tick has fired `onPlay`.
		*/
		this.started = false;
		/**
		* A target set since the last tick, applied at the next one so any
		* number of sets per frame cost one retarget.
		*/
		this.hasNextTarget = false;
		this.nextTarget = 0;
		/**
		* Bound to the instance so `animation.stop` can be passed around.
		*/
		this.stop = () => {
			if (this.state === "idle") return;
			this.teardown();
			this.options.onStop?.();
		};
		this.options = options;
		this.factory = options.type;
		this.generator = this.factory(options);
		const { driver } = options;
		if (driver) this.driver = driver((timestamp) => this.tick(timestamp));
		this.startTime = this.now();
		this.state = "running";
		if (this.driver) this.driver.start();
		else {
			active.size || frame.update(tickAll, true);
			active.add(this);
		}
	}
	/**
	* Aim at a new target from wherever the animation has reached by the
	* next tick. `velocity` fixes the velocity to steer with, otherwise
	* the generator's is used.
	*/
	setTarget(target, velocity) {
		this.nextTarget = target;
		this.nextVelocity = velocity;
		this.hasNextTarget = true;
	}
	/**
	* Steer towards new keyframes from the current position and velocity.
	* Springs are updated in place; other generators are recreated.
	*/
	retarget(keyframes, velocity) {
		const { options, generator } = this;
		options.keyframes = keyframes;
		options.velocity = velocity;
		this.startTime = this.now();
		this.currentTime = 0;
		if (generator.retarget) generator.retarget(keyframes, velocity);
		else this.generator = this.factory(options);
	}
	tick(timestamp) {
		const { options, hasNextTarget: retargeted } = this;
		const { delay = 0, onUpdate, onPlay } = options;
		if (!this.started) this.startTime = resolveStartTime(this.startTime, timestamp);
		const elapsed = Math.round(timestamp - this.startTime) - delay;
		const t = this.currentTime = Math.max(0, elapsed);
		const state = this.generator.next(t);
		const value = elapsed < 0 ? options.keyframes[0] : state.value;
		if (retargeted) {
			/**
			* Steer from where the current trajectory has reached this
			* frame, then render that position as the new origin.
			*/
			this.hasNextTarget = false;
			const { keyframes } = options;
			keyframes[0] = value;
			keyframes[1] = this.nextTarget;
			this.retarget(keyframes, this.nextVelocity ?? this.getGeneratorVelocity());
		}
		if (retargeted || !this.started) {
			this.started = true;
			onPlay?.();
		}
		/**
		* Callbacks may stop this animation or set a new target, so check
		* the live state rather than what was read at the top of the tick.
		*/
		if (this.state !== "running") return;
		onUpdate?.(value);
		if (state.done && elapsed >= 0 && !retargeted && !this.hasNextTarget && this.state === "running") {
			this.notifyFinished();
			this.teardown();
			this.state = "finished";
			options.onComplete?.();
		}
	}
	getGeneratorVelocity() {
		return calcGeneratorVelocity(this.generator, this.currentTime, this.options.velocity);
	}
	now() {
		return this.driver ? this.driver.now() : time$1.now();
	}
	teardown() {
		this.state = "idle";
		if (this.driver) this.driver.stop();
		else {
			active.delete(this);
			active.size || cancelFrame(tickAll);
		}
	}
};
// node_modules/motion-dom/dist/es/gestures/utils/is-primary-pointer.mjs
var isPrimaryPointer = (event) => {
	if (event.pointerType === "mouse") return typeof event.button !== "number" || event.button <= 0;
	else
 /**
	* isPrimary is true for all mice buttons, whereas every touch point
	* is regarded as its own input. So subsequent concurrent touch points
	* will be false.
	*
	* Specifically match against false here as incomplete versions of
	* PointerEvents in very old browser might have it set as undefined.
	*/
	return event.isPrimary !== false;
};
// node_modules/motion-dom/dist/es/events/event-info.mjs
function extractEventInfo(event) {
	return { point: {
		x: event.pageX,
		y: event.pageY
	} };
}
// node_modules/motion-dom/dist/es/gestures/drag/state/is-active.mjs
var isDragging = {
	x: false,
	y: false
};
function isDragActive() {
	return isDragging.x || isDragging.y;
}
// node_modules/motion-dom/dist/es/gestures/utils/setup.mjs
function setupGesture(elementOrSelector, options) {
	const elements = resolveElements(elementOrSelector);
	const gestureAbortController = new AbortController();
	return [
		elements,
		{
			passive: true,
			...options,
			signal: gestureAbortController.signal
		},
		addToScope(() => gestureAbortController.abort())
	];
}
// node_modules/motion-dom/dist/es/gestures/hover.mjs
function isValidHover(event) {
	return !(event.pointerType === "touch" || isDragActive());
}
/**
* Create a hover gesture. hover() is different to .addEventListener("pointerenter")
* in that it has an easier syntax, filters out polyfilled touch events, interoperates
* with drag gestures, and automatically removes the "pointerleave" event listener when the hover ends.
*
* @public
*/
function hover(elementOrSelector, onHoverStart, options = {}) {
	onHoverStart = bindToScope(onHoverStart);
	const [elements, eventOptions, cancel] = setupGesture(elementOrSelector, options);
	elements.forEach((element) => {
		let isPressed = false;
		let deferredHoverEnd = false;
		let hoverEndCallback;
		const removePointerLeave = () => {
			element.removeEventListener("pointerleave", onPointerLeave);
		};
		const endHover = (event) => {
			if (hoverEndCallback) {
				hoverEndCallback(event);
				hoverEndCallback = void 0;
			}
			removePointerLeave();
		};
		const onPointerUp = (event) => {
			isPressed = false;
			window.removeEventListener("pointerup", onPointerUp);
			window.removeEventListener("pointercancel", onPointerUp);
			if (deferredHoverEnd) {
				deferredHoverEnd = false;
				endHover(event);
			}
		};
		const onPointerDown = () => {
			isPressed = true;
			window.addEventListener("pointerup", onPointerUp, eventOptions);
			window.addEventListener("pointercancel", onPointerUp, eventOptions);
		};
		const onPointerLeave = (leaveEvent) => {
			if (leaveEvent.pointerType === "touch") return;
			if (isPressed) {
				deferredHoverEnd = true;
				return;
			}
			endHover(leaveEvent);
		};
		const onPointerEnter = (enterEvent) => {
			if (!isValidHover(enterEvent)) return;
			deferredHoverEnd = false;
			const onHoverEnd = onHoverStart(element, enterEvent);
			if (typeof onHoverEnd !== "function") return;
			hoverEndCallback = onHoverEnd;
			element.addEventListener("pointerleave", onPointerLeave, eventOptions);
		};
		element.addEventListener("pointerenter", onPointerEnter, eventOptions);
		element.addEventListener("pointerdown", onPointerDown, eventOptions);
	});
	return cancel;
}
// node_modules/motion-dom/dist/es/gestures/utils/is-node-or-child.mjs
/**
* Recursively traverse up the tree to check whether the provided child node
* is the parent or a descendant of it.
*
* @param parent - Element to find
* @param child - Element to test against parent
*/
var isNodeOrChild = (parent, child) => {
	if (!child) return false;
	else if (parent === child) return true;
	else return isNodeOrChild(parent, child.parentElement);
};
// node_modules/motion-dom/dist/es/gestures/press/utils/is-keyboard-accessible.mjs
var keyboardAccessibleElements = /* @__PURE__ */ new Set([
	"BUTTON",
	"INPUT",
	"SELECT",
	"TEXTAREA",
	"A"
]);
/**
* Checks if an element is natively keyboard accessible (focusable).
* Used by the press gesture to determine if we need to add tabIndex.
*/
function isElementKeyboardAccessible(element) {
	return keyboardAccessibleElements.has(element.tagName) || element.isContentEditable === true;
}
// node_modules/motion-dom/dist/es/gestures/press/utils/state.mjs
var isPressing = /* @__PURE__ */ new WeakSet();
// node_modules/motion-dom/dist/es/gestures/press/utils/keyboard.mjs
/**
* Filter out events that are not "Enter" keys.
*/
function filterEvents(callback) {
	return (event) => {
		if (event.key !== "Enter") return;
		callback(event);
	};
}
function firePointerEvent(target, type) {
	target.dispatchEvent(new PointerEvent("pointer" + type, {
		isPrimary: true,
		bubbles: true
	}));
}
var enableKeyboardPress = (element, eventOptions) => {
	/**
	* Listeners are scoped to this focus and all released on blur, rather
	* than added per Enter press, so they can't accumulate and fire
	* duplicate pointerup/pointercancel events. See #3935.
	*/
	let isKeyPressing = false;
	const handleKeydown = filterEvents(() => {
		if (isKeyPressing || isPressing.has(element)) return;
		isKeyPressing = true;
		firePointerEvent(element, "down");
	});
	const handleKeyup = filterEvents(() => {
		if (!isKeyPressing) return;
		isKeyPressing = false;
		firePointerEvent(element, "up");
	});
	element.addEventListener("keydown", handleKeydown, eventOptions);
	element.addEventListener("keyup", handleKeyup, eventOptions);
	/**
	* On blur, remove the key listeners and cancel any keyboard press.
	*/
	element.addEventListener("blur", () => {
		element.removeEventListener("keydown", handleKeydown);
		element.removeEventListener("keyup", handleKeyup);
		if (isKeyPressing) firePointerEvent(element, "cancel");
	}, {
		...eventOptions,
		once: true
	});
};
// node_modules/motion-dom/dist/es/gestures/press/index.mjs
/**
* Filter out events that are not primary pointer events, or are triggering
* while a Motion gesture is active.
*/
function isValidPressEvent(event) {
	return isPrimaryPointer(event) && !isDragActive();
}
var claimedPointerDownEvents = /* @__PURE__ */ new WeakSet();
/**
* Max distance in px between consecutive presses of a `count` sequence.
* Android's `ViewConfiguration` double tap slop is 100dp.
*/
var sequenceSlop = 100;
/**
* Max distance in px a pointer can move during a held press (`hold`
* pending, or `repeat`). Android's `ViewConfiguration` touch slop is 8dp.
*/
var holdSlop = 8;
var exceeds = (a, b, max) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) > max;
var preventDefault = (event) => event.preventDefault();
/**
* Create a press gesture.
*
* Press is different to `"pointerdown"`, `"pointerup"` in that it
* automatically filters out secondary pointer events like right
* click and multitouch.
*
* It also adds accessibility support for keyboards, where
* an element with a press gesture will receive focus and
*  trigger on Enter `"keydown"` and `"keyup"` events.
*
* This is different to a browser's `"click"` event, which does
* respond to keyboards but only for the `"click"` itself, rather
* than the press start and end/cancel. The element also needs
* to be focusable for this to work, whereas a press gesture will
* make an element focusable by default.
*
* `onPressStart` fires on the first pointer or key down, and can return
* a function to call when the press ends, or an object of handlers for
* this press:
*
* ```js
* press(button, () => ({
*   onHold: (progress) => {},
*   onComplete: (event, { success }) => {},
* }), { hold: 0.5 })
* ```
*
* @public
*/
function press(targetOrSelector, onPressStart, options = {}) {
	onPressStart = bindToScope(onPressStart);
	const [targets, eventOptions, cancelEvents] = setupGesture(targetOrSelector, options);
	const sequences = /* @__PURE__ */ new WeakMap();
	const startPress = (startEvent) => {
		const target = startEvent.currentTarget;
		if (!isValidPressEvent(startEvent)) return;
		if (claimedPointerDownEvents.has(startEvent)) return;
		if (options.stopPropagation) claimedPointerDownEvents.add(startEvent);
		/**
		* Options are read per press so they can be updated between presses.
		*/
		const { count: presses = 1, countTimeout = .3, hold = 0, repeat } = options;
		const downTime = time$1.now();
		const holdTime = /* @__PURE__ */ secondsToMilliseconds(hold);
		const timeout = /* @__PURE__ */ secondsToMilliseconds(countTimeout);
		let previous = sequences.get(target);
		/**
		* A press during a `count` sequence continues it. If it's too late
		* or too far away, the sequence is cancelled and this press starts
		* a new one.
		*/
		if (previous?.expire(exceeds(previous.event, startEvent, sequenceSlop))) previous = void 0;
		else if (previous) {
			cancelFrame(previous.expire);
			sequences.delete(target);
		}
		const count = previous ? previous.count + 1 : 1;
		const isFinal = count >= presses;
		const isHeld = isFinal && (hold || repeat);
		let isActive = !hold;
		let repeats = 0;
		let handlers;
		isPressing.add(target);
		if (previous) handlers = previous.handlers;
		else {
			const result = onPressStart(target, startEvent);
			handlers = typeof result === "function" ? { onComplete: result } : result || {};
		}
		isFinal && isActive && handlers.onActive?.();
		/**
		* While held, `onHold` reports progress from 0 to 1 over `hold`,
		* then over each `repeat`. Each cycle reports exactly 1 at its end,
		* then 0 on the next frame.
		*/
		const repeatTime = /* @__PURE__ */ secondsToMilliseconds(repeat);
		let length = holdTime || repeatTime;
		let cycleEnd = downTime + length;
		let isCycleStart = true;
		const tick = () => {
			if (eventOptions.signal.aborted) return cancelFrame(tick);
			let progress = Math.min(1 - (cycleEnd - time$1.now()) / length, 1);
			/**
			* The frame after a boundary reports 0, so each cycle visibly
			* restarts. Boundaries are timed from `downTime`, so this
			* doesn't delay the next one. If a long frame has already
			* passed the next boundary, it reports 1 instead.
			*/
			if (isCycleStart && progress < 1) progress = 0;
			isCycleStart = false;
			handlers.onHold?.(progress);
			if (progress < 1) return;
			if (isActive) handlers.onRepeat?.(++repeats);
			else {
				isActive = true;
				handlers.onActive?.();
			}
			if (repeat) {
				isCycleStart = true;
				cycleEnd += length = repeatTime;
			} else cancelFrame(tick);
		};
		/**
		* End listeners run in the capture phase so a descendant calling
		* stopPropagation() in its own pointerup handler can't prevent the
		* press gesture from ending. This also keeps the gesture-end
		* ordering consistent with the drag gesture. See #2794.
		*/
		const endEventOptions = {
			...eventOptions,
			capture: true
		};
		const onPointerEnd = (endEvent, success) => {
			/**
			* Another touch lifting (for instance after a pinch) doesn't
			* end the press.
			*/
			if (!isPrimaryPointer(endEvent)) return;
			window.removeEventListener("pointerup", onPointerUp, endEventOptions);
			window.removeEventListener("pointercancel", onPointerCancel, endEventOptions);
			window.removeEventListener("pointermove", onPointerMove, endEventOptions);
			target.removeEventListener("contextmenu", preventDefault);
			cancelFrame(tick);
			isPressing.delete(target);
			/**
			* A press that ends while a drag is active is a cancel.
			*/
			if (isDragActive()) success = false;
			if (success && !isFinal) {
				/**
				* Wait for the next press of the sequence, and cancel the
				* gesture if it doesn't arrive in time.
				*/
				const end = time$1.now();
				/**
				* Cancels the sequence if it's `force`d, or the interval
				* has passed. Runs every frame, where `force` is frame
				* data, so it's checked with `=== true`.
				*/
				const expire = (force) => {
					const isAborted = eventOptions.signal.aborted;
					if (isAborted || force === true || time$1.now() - end > timeout) {
						cancelFrame(expire);
						sequences.delete(target);
						isAborted || handlers.onComplete?.(endEvent, { success: false });
						return true;
					}
				};
				sequences.set(target, {
					count,
					event: startEvent,
					handlers,
					expire
				});
				frame.update(expire, true);
			} else
 /**
			* Releasing before `hold` is reached is a cancel.
			*/
			handlers.onComplete?.(endEvent, { success: success && isActive });
		};
		const onPointerUp = (upEvent) => {
			onPointerEnd(upEvent, target === window || target === document || options.useGlobalTarget || isNodeOrChild(target, upEvent.target));
		};
		const onPointerCancel = (cancelEvent) => {
			onPointerEnd(cancelEvent, false);
		};
		/**
		* Moving during a pending long press, or a repeating press, cancels
		* it, so scrolling on touch devices doesn't trigger it. A drag
		* starting during a `count` sequence cancels it.
		*/
		const onPointerMove = (moveEvent) => {
			if (isPrimaryPointer(moveEvent) && ((repeat || !isActive) && exceeds(startEvent, moveEvent, holdSlop) || presses > 1 && isDragActive())) onPointerCancel(moveEvent);
		};
		window.addEventListener("pointerup", onPointerUp, endEventOptions);
		window.addEventListener("pointercancel", onPointerCancel, endEventOptions);
		if (isHeld || presses > 1) window.addEventListener("pointermove", onPointerMove, endEventOptions);
		if (isHeld) {
			frame.update(tick, true);
			/**
			* Touch devices open a context menu or callout on long press,
			* which would cancel the gesture.
			*/
			target.addEventListener("contextmenu", preventDefault, {
				...eventOptions,
				passive: false
			});
		}
	};
	targets.forEach((target) => {
		(options.useGlobalTarget ? window : target).addEventListener("pointerdown", startPress, eventOptions);
		if (isHTMLElement(target)) {
			target.addEventListener("focus", () => enableKeyboardPress(target, eventOptions), eventOptions);
			if (!isElementKeyboardAccessible(target) && !target.hasAttribute("tabindex")) target.tabIndex = 0;
		}
	});
	return cancelEvents;
}
// node_modules/motion-dom/dist/es/resize/handle-element.mjs
var resizeHandlers = /* @__PURE__ */ new WeakMap();
var observer;
var getSize = (borderBoxAxis, svgAxis, htmlAxis) => (target, borderBoxSize) => {
	if (borderBoxSize && borderBoxSize[0]) return borderBoxSize[0][borderBoxAxis + "Size"];
	else if (isSVGElement(target) && "getBBox" in target) return target.getBBox()[svgAxis];
	else return target[htmlAxis];
};
var getWidth = /*@__PURE__*/ getSize("inline", "width", "offsetWidth");
var getHeight = /*@__PURE__*/ getSize("block", "height", "offsetHeight");
function notifyTarget({ target, borderBoxSize }) {
	resizeHandlers.get(target)?.forEach((handler) => {
		handler(target, {
			get width() {
				return getWidth(target, borderBoxSize);
			},
			get height() {
				return getHeight(target, borderBoxSize);
			}
		});
	});
}
function notifyAll(entries) {
	entries.forEach(notifyTarget);
}
function createResizeObserver() {
	if (typeof ResizeObserver === "undefined") return;
	observer = new ResizeObserver(notifyAll);
}
function resizeElement(target, handler) {
	if (!observer) createResizeObserver();
	const elements = resolveElements(target);
	elements.forEach((element) => {
		let elementHandlers = resizeHandlers.get(element);
		if (!elementHandlers) {
			elementHandlers = /* @__PURE__ */ new Set();
			resizeHandlers.set(element, elementHandlers);
		}
		elementHandlers.add(handler);
		observer?.observe(element);
	});
	return () => {
		elements.forEach((element) => {
			const elementHandlers = resizeHandlers.get(element);
			elementHandlers?.delete(handler);
			if (!elementHandlers?.size) observer?.unobserve(element);
		});
	};
}
// node_modules/motion-dom/dist/es/resize/handle-window.mjs
var windowCallbacks = /* @__PURE__ */ new Set();
var windowResizeHandler;
function createWindowResizeHandler() {
	windowResizeHandler = () => {
		const info = {
			get width() {
				return window.innerWidth;
			},
			get height() {
				return window.innerHeight;
			}
		};
		windowCallbacks.forEach((callback) => callback(info));
	};
	window.addEventListener("resize", windowResizeHandler);
}
function resizeWindow(callback) {
	windowCallbacks.add(callback);
	if (!windowResizeHandler) createWindowResizeHandler();
	return () => {
		windowCallbacks.delete(callback);
		if (!windowCallbacks.size && typeof windowResizeHandler === "function") {
			window.removeEventListener("resize", windowResizeHandler);
			windowResizeHandler = void 0;
		}
	};
}
// node_modules/motion-dom/dist/es/resize/index.mjs
function resize(a, b) {
	return addToScope(typeof a === "function" ? resizeWindow(a) : resizeElement(a, b));
}
// node_modules/motion-dom/dist/es/utils/transform.mjs
function transform(...args) {
	const useImmediate = !Array.isArray(args[0]);
	const argOffset = useImmediate ? 0 : -1;
	const inputValue = args[0 + argOffset];
	const interpolator = interpolate(args[1 + argOffset], args[2 + argOffset], args[3 + argOffset]);
	return useImmediate ? interpolator(inputValue) : interpolator;
}
// node_modules/motion-dom/dist/es/value/utils/follow.mjs
/**
* Animate `value` to its latest value with the generator in
* `options.type`, tracking `source` if it's a `MotionValue`. Takes a
* generator rather than a type name, so spring-only callers don't
* bundle every generator.
*/
function follow(value, source, options) {
	const initialValue = value.get();
	let activeAnimation = null;
	let set;
	const unit = typeof initialValue === "string" ? initialValue.replace(/[\d.-]+(?:e[-+]?\d+)?/gi, "") : void 0;
	const onUpdate = (v) => set(unit ? v + unit : v);
	const onPlay = () => value["events"]?.animationStart?.notify();
	const stopAnimation = () => {
		if (activeAnimation) {
			activeAnimation.stop();
			activeAnimation = null;
		}
		value.animation = void 0;
	};
	value.attach((v, safeSet) => {
		set = safeSet;
		const target = asNumber(v);
		if (activeAnimation?.state === "running") {
			/**
			* Steer the running animation rather than replacing it. This
			* keeps its completion promise and uses its analytical velocity
			* for accuracy, preventing systematic velocity loss at high
			* frame rates (240hz+).
			*/
			activeAnimation.setTarget(target, options.velocity);
			return;
		}
		const current = asNumber(value.get());
		const velocity = activeAnimation ? activeAnimation.getGeneratorVelocity() : value.getVelocity();
		stopAnimation();
		if (current === target) return;
		const animation = activeAnimation = new FollowAnimation({
			keyframes: [current, target],
			velocity,
			restDelta: .001,
			restSpeed: .01,
			...options,
			onUpdate,
			onPlay
		});
		value.animation = animation;
		animation.then(() => {
			if (activeAnimation !== animation) return;
			activeAnimation = null;
			value.animation = void 0;
			value["events"]?.animationComplete?.notify();
		});
	}, stopAnimation);
	if (isMotionValue(source)) {
		let skipNextAnimation = options.skipInitialAnimation === true;
		const onSourceChange = (v) => {
			if (skipNextAnimation) {
				skipNextAnimation = false;
				value.jump(parseValue(v, unit), false);
			} else value.set(parseValue(v, unit));
		};
		const removeSourceOnChange = source.on("change", onSourceChange);
		/**
		* Catch up on a change made before we subscribed, for instance
		* between a React render reading the source and the effect
		* attaching to it. Subtracting is falsy for equal or non-numeric
		* (NaN) values.
		*/
		const latest = source.get();
		if (asNumber(latest) - asNumber(value.get())) onSourceChange(latest);
		const removeValueOnDestroy = value.on("destroy", removeSourceOnChange);
		/**
		* Stop our animation on detach, otherwise a re-attach (new
		* options, Strict Mode) starts a second animation that fights
		* this orphaned one. The catch-up above resumes from the
		* current value and velocity.
		*/
		return () => {
			removeSourceOnChange();
			removeValueOnDestroy();
			stopAnimation();
		};
	}
	return stopAnimation;
}
function parseValue(v, unit) {
	return unit ? v + unit : v;
}
// node_modules/motion-dom/dist/es/value/spring-value.mjs
/**
* Attach a spring animation to a MotionValue that will animate whenever the value changes.
*
* @param value - The MotionValue to animate
* @param source - Initial value or MotionValue to track
* @param options - Spring configuration options
* @returns Cleanup function
*
* @public
*/
function attachSpring(value, source, options) {
	return follow(value, source, {
		...options,
		type: spring
	});
}
// node_modules/motion-dom/dist/es/render/feature-definitions.mjs
/**
* LazyMotion registers features before it loads the renderer. Keeping the
* shared binding here lets a split build defer the VisualElement class.
*/
var featureDefinitions = {};
/**
* Set feature definitions for all VisualElements.
* This should be called by the framework layer (e.g., framer-motion) during initialization.
*/
function setFeatureDefinitions(definitions) {
	featureDefinitions = definitions;
}
/**
* Get the current feature definitions
*/
function getFeatureDefinitions() {
	return featureDefinitions;
}
// node_modules/motion-dom/dist/es/render/utils/is-animation-controls.mjs
function isAnimationControls(v) {
	return v !== null && typeof v === "object" && typeof v.start === "function";
}
// node_modules/motion-dom/dist/es/render/utils/is-variant-label.mjs
/**
* Decides if the supplied variable is variant label
*/
function isVariantLabel(v) {
	return typeof v === "string" || Array.isArray(v);
}
// node_modules/motion-dom/dist/es/render/utils/variant-props.mjs
var variantPriorityOrder = [
	"animate",
	"whileInView",
	"whileFocus",
	"whileHover",
	"whileTap",
	"whileDrag",
	"whilePinch",
	"exit"
];
var variantProps = /* @__PURE__ */ ["initial"].concat(variantPriorityOrder);
// node_modules/motion-dom/dist/es/render/utils/is-controlling-variants.mjs
function isControllingVariants(props) {
	if (isAnimationControls(props.animate)) return true;
	for (let i = 0; i < variantProps.length; i++) if (isVariantLabel(props[variantProps[i]])) return true;
	return false;
}
function isVariantNode(props) {
	return Boolean(isControllingVariants(props) || props.variants);
}
// node_modules/motion-dom/dist/es/render/utils/motion-values.mjs
/**
* Updates motion values from props changes.
* Uses `any` type for element to avoid circular dependencies with VisualElement.
*/
function updateMotionValuesFromProps(element, next, prev) {
	for (const key in next) {
		const nextValue = next[key];
		const prevValue = prev[key];
		if (isMotionValue(nextValue))
 /**
		* If this is a motion value found in props or style, we want to add it
		* to our visual element's motion value map.
		*/
		element.addValue(key, nextValue);
		else if (isMotionValue(prevValue))
 /**
		* If we're swapping from a motion value to a static value,
		* create a new motion value from that
		*/
		element.addValue(key, motionValue(nextValue, { owner: element }));
		else if (prevValue !== nextValue) {
			/**
			* If this is a flat value that has changed, update the motion value
			* or create one if it doesn't exist. We only want to do this if we're
			* not handling the value with our animation state.
			*/
			if (element.hasValue(key)) {
				const existingValue = element.getValue(key);
				if (existingValue.liveStyle === true) existingValue.jump(nextValue);
				else if (!existingValue.hasAnimated) existingValue.set(nextValue);
			} else {
				const latestValue = element.getStaticValue(key);
				element.addValue(key, motionValue(latestValue !== void 0 ? latestValue : nextValue, { owner: element }));
			}
		}
	}
	for (const key in prev) if (next[key] === void 0) element.removeValue(key);
	return next;
}
// node_modules/motion-dom/dist/es/render/VisualElement.mjs
var propEventHandlers = [
	"AnimationStart",
	"AnimationComplete",
	"Update",
	"BeforeLayoutMeasure",
	"LayoutMeasure",
	"LayoutAnimationStart",
	"LayoutAnimationComplete"
];
/**
* A VisualElement is the MotionNode of a component: it adds the props,
* variants, features and presence that a framework drives a subject
* with. Its values are stored and written by MotionNode.
*/
var VisualElement = class extends MotionNode {
	/**
	* This method takes React props and returns found MotionValues. For example, HTML
	* MotionValues will be found within the style prop, whereas for Three.js within attribute arrays.
	*
	* This isn't an abstract method as it needs calling in the constructor, but it is
	* intended to be one.
	*/
	scrapeMotionValuesFromProps(_props, _prevProps, _visualElement) {
		return {};
	}
	constructor({ parent, props, presenceContext, reducedMotionConfig, skipAnimations, blockInitialAnimation, visualState }, options = {}) {
		super();
		/**
		* A set containing references to this VisualElement's children.
		*/
		this.children = /* @__PURE__ */ new Set();
		/**
		* Decides whether this VisualElement should animate in reduced motion
		* mode.
		*
		* TODO: This is currently set on every individual VisualElement but feels
		* like it could be set globally.
		*/
		this.shouldReduceMotion = null;
		/**
		* Decides whether animations should be skipped for this VisualElement.
		* Useful for E2E tests and visual regression testing.
		*/
		this.shouldSkipAnimations = false;
		/**
		* Cleanup functions for active features (hover/tap/exit etc)
		*/
		this.features = {};
		/**
		* A reference to the previously-provided motion values as returned
		* from scrapeMotionValuesFromProps. We use the keys in here to determine
		* if any motion values need to be removed after props are updated.
		*/
		this.prevMotionValues = {};
		/**
		* An object containing a SubscriptionManager for each active event.
		*/
		this.events = {};
		/**
		* An object containing an unsubscribe function for each prop event subscription.
		* For example, every "Update" event can have multiple subscribers via
		* VisualElement.on(), but only one of those can be defined via the onUpdate prop.
		*/
		this.propEventSubscriptions = {};
		/**
		* Schedule every key to be written in the next frame. Before mount
		* there's nothing to write to, and the component's first styles
		* are rendered from its latest values.
		*/
		this.scheduleRender = () => {
			if (!this.current) return;
			this.requestFlush();
			this.isAllPending = true;
		};
		this.notifyUpdate = () => this.notify("Update", this.latestValues);
		this.renderNow = () => this.render();
		const { latestValues, motionValues } = visualState;
		this.latestValues = latestValues;
		this.baseTarget = { ...latestValues };
		this.initialValues = props.initial ? { ...latestValues } : {};
		this.parent = parent;
		this.props = props;
		this.presenceContext = presenceContext;
		this.depth = parent ? parent.depth + 1 : 0;
		this.reducedMotionConfig = reducedMotionConfig;
		this.skipAnimationsConfig = skipAnimations;
		this.options = options;
		this.blockInitialAnimation = Boolean(blockInitialAnimation);
		this.isControllingVariants = isControllingVariants(props);
		this.isVariantNode = isVariantNode(props);
		if (this.isVariantNode) this.variantChildren = /* @__PURE__ */ new Set();
		this.manuallyAnimateOnMount = Boolean(parent && parent.current);
		/**
		* Any motion values that are provided to the element when created
		* aren't yet bound to the element, as this would technically be impure.
		* However, we iterate through the motion values and set them to the
		* initial values for this component.
		*
		* TODO: This is impure and we should look at changing this to run on mount.
		* Doing so will break some tests but this isn't necessarily a breaking change,
		* more a reflection of the test.
		*/
		const initialMotionValues = this.scrapeMotionValuesFromProps(props, {}, this);
		for (const key in initialMotionValues) {
			const value = initialMotionValues[key];
			if (key !== "willChange" && latestValues[key] !== void 0 && isMotionValue(value))
 /**
			* A node made after the first render (features loaded
			* lazily) keeps a value that has changed since (#4160).
			*/
			motionValues && value.get() !== motionValues[key] ? latestValues[key] = value.get() : value.set(latestValues[key]);
		}
	}
	mount(instance) {
		/**
		* If this element has been mounted before (e.g. after a Suspense
		* unmount/remount), reset motion values to their initial state
		* so animations replay correctly from initial → animate, unless
		* the presence asks to keep them or the element is only shown
		* again to exit (#4049).
		*/
		const presence = this.presenceContext;
		if (this.hasBeenMounted && presence?.isPresent !== false && !presence?.keepValuesOnRemount) for (const key in this.initialValues) {
			this.values.get(key)?.jump(this.initialValues[key]);
			this.latestValues[key] = this.initialValues[key];
		}
		this.current = instance;
		nodeStore.set(instance, this);
		this.projection?.instance || this.projection?.mount(instance);
		/**
		* Join the closest variant node above, so its variant changes
		* propagate here, unless inherit={false} cuts the chain.
		*/
		if (this.isVariantNode && !this.isControllingVariants) {
			let node = this;
			do
				node = node.props.inherit !== false && node.parent;
			while (node && !node.isVariantNode);
			if (node) {
				const { variantChildren } = node;
				variantChildren.add(this);
				this.removeFromVariantTree = () => variantChildren.delete(this);
			}
		}
		this.values.forEach((value, key) => this.bindValue(key, value));
		/**
		* A subject that's shown again can be showing anything.
		*/
		this.hasBeenMounted && this.scheduleRender();
		/**
		* Determine reduced motion preference. Only initialize the matchMedia
		* listener if we actually need the dynamic value (i.e., when config
		* is neither "never" nor "always").
		*/
		const { reducedMotionConfig } = this;
		this.shouldReduceMotion = reducedMotionConfig !== "never" && (reducedMotionConfig === "always" || (hasReducedMotionListener.current || initPrefersReducedMotion(), prefersReducedMotion.current));
		/**
		* Set whether animations should be skipped based on the config.
		*/
		this.shouldSkipAnimations = this.skipAnimationsConfig ?? false;
		this.parent?.addChild(this);
		this.update(this.props, this.presenceContext);
		this.hasBeenMounted = true;
	}
	unmount() {
		this.projection?.unmount();
		cancelFrame(this.notifyUpdate);
		/**
		* Stop listening to every value, keeping the values themselves,
		* as the subject may come back.
		*/
		for (const key in this.bindings) {
			const binding = this.bindings[key];
			binding && this.stop(binding);
		}
		this.bindings = {};
		this.shared = void 0;
		this.numPending = 0;
		this.isAllPending = false;
		this.removeFromVariantTree?.();
		this.parent?.removeChild(this);
		for (const key in this.events) this.events[key].clear();
		for (const key in this.features) {
			const feature = this.features[key];
			if (feature) {
				feature.unmount();
				feature.isMounted = false;
			}
		}
		this.current = null;
	}
	addChild(child) {
		this.children.add(child);
		(this.enteringChildren || (this.enteringChildren = /* @__PURE__ */ new Set())).add(child);
	}
	removeChild(child) {
		this.children.delete(child);
		this.enteringChildren?.delete(child);
	}
	bindValue(key, value) {
		const accelerate = value?.accelerate;
		if (accelerate?.bind && acceleratedValues.has(key) && this.current instanceof HTMLElement) {
			this.unbind(key);
			this.values.set(key, value);
			const latest = value.get();
			if (latest !== void 0) this.latestValues[key] = latest;
			this.bindings[key] = { stop: accelerate.bind(this.current, key, accelerate) };
			return;
		}
		/**
		* The framework renders a value it binds, and one made to
		* animate starts from what the subject shows.
		*/
		this.isSilent = true;
		super.bindValue(key, value);
		this.isSilent = false;
		if (value && typeof window !== "undefined" && window.MotionCheckAppearSync) {
			const binding = this.bindings[key];
			if (binding) {
				const { stop } = binding;
				const removeSyncCheck = window.MotionCheckAppearSync(this, key, value);
				binding.stop = () => {
					stop?.();
					removeSyncCheck?.();
				};
			}
		}
	}
	hasValue(key) {
		return this.values.has(key);
	}
	getStaticValue(key) {
		return this.latestValues[key];
	}
	/**
	* Set the latest value of a key without a motion value. It's written
	* by the next render.
	*/
	setStaticValue(key, value) {
		this.latestValues[key] = value;
	}
	/**
	* Keys that have a latest value but no motion value are bound when
	* they're first rendered.
	*/
	queueAll(test) {
		if (!test) for (const key in this.latestValues) this.bindings[key] || this.bindValue(key);
		super.queueAll(test);
	}
	onChange(key) {
		this.props.onUpdate && frame.preRender(this.notifyUpdate);
		if (this.projection && transformProps.has(key)) this.projection.isTransformDirty = true;
	}
	sortNodePosition(other) {
		/**
		* If either node isn't mounted, or they aren't even of the same type,
		* we can't compare their document order.
		*/
		if (!this.current || !other.current || !this.sortInstanceNodePosition || this.type !== other.type) return 0;
		return this.sortInstanceNodePosition(this.current, other.current);
	}
	updateFeatures() {
		let key = "animation";
		for (key in featureDefinitions) {
			const featureDefinition = featureDefinitions[key];
			if (!featureDefinition) continue;
			const { isEnabled, Feature: FeatureConstructor } = featureDefinition;
			/**
			* If this feature is enabled but not active, make a new instance.
			*/
			if (!this.features[key] && FeatureConstructor && isEnabled(this.props)) this.features[key] = new FeatureConstructor(this);
			/**
			* If we have a feature, mount or update it.
			*/
			if (this.features[key]) {
				const feature = this.features[key];
				if (feature.isMounted) feature.update();
				else {
					feature.mount();
					feature.isMounted = true;
				}
			}
		}
	}
	/**
	* Measure the current viewport box with or without transforms.
	* Only measures axis-aligned boxes, rotate and skew must be manually
	* removed with a re-render to work.
	*/
	measureViewportBox() {
		return this.current ? this.measureInstanceViewportBox(this.current, this.props) : createBox();
	}
	/**
	* Update the provided props. Ensure any newly-added motion values are
	* added to our map, old ones removed, and listeners updated.
	*/
	update(props, presenceContext) {
		const { transformTemplate, onUpdate } = this.props;
		/**
		* Queued now, while the node still has the old props, so a
		* transformTemplate that is removed is written over.
		*/
		if ((props.transformTemplate || transformTemplate) && this.current) {
			this.requestFlush();
			this.queueAll();
		}
		/**
		* Transforms on the compositor can't use a new transformTemplate
		* or onUpdate, so move them to the main thread.
		*/
		if (props.transformTemplate && !transformTemplate || props.onUpdate && !onUpdate) transformGroups.get(this.current)?.demote();
		this.prevProps = this.props;
		this.props = props;
		this.prevPresenceContext = this.presenceContext;
		this.presenceContext = presenceContext;
		/**
		* Update prop event handlers ie onAnimationStart, onAnimationComplete
		*/
		for (let i = 0; i < propEventHandlers.length; i++) {
			const key = propEventHandlers[i];
			const listener = props["on" + key];
			/**
			* Replaced rather than deleted, as delete is slow even when
			* there's nothing to remove.
			*/
			this.propEventSubscriptions[key]?.();
			this.propEventSubscriptions[key] = listener ? this.on(key, listener) : void 0;
		}
		this.prevMotionValues = updateMotionValuesFromProps(this, this.scrapeMotionValuesFromProps(props, this.prevProps || {}, this), this.prevMotionValues);
		this.handleChildMotionValue?.();
	}
	getProps() {
		return this.props;
	}
	/**
	* Returns the variant definition with a given name.
	*/
	getVariant(name) {
		return this.props.variants?.[name];
	}
	/**
	* Returns the defined default transition on this component.
	*/
	getDefaultTransition() {
		return this.props.transition;
	}
	getTransformPagePoint() {
		return this.props.transformPagePoint;
	}
	getValue(key, defaultValue) {
		return this.props.values?.[key] || super.getValue(key, defaultValue);
	}
	/**
	* If we're trying to animate to a previously unencountered value,
	* we need to check for it in our state and as a last resort read it
	* directly from the instance (which might have performance implications).
	*/
	readValue(key, target) {
		let value = this.latestValues[key] !== void 0 || !this.current ? this.latestValues[key] : this.getBaseTargetFromProps(this.props, key) ?? this.readValueFromInstance(this.current, key, this.options);
		if (value !== void 0 && value !== null) {
			if (typeof value === "string" && (isNumericalString(value) || isZeroValueString(value))) value = parseFloat(value);
			else if (
			/**
			* If the value as read isn't animatable (e.g. "none") but
			* the target is, derive an animatable none from the target.
			* A value is animatable if it's a number or contains a
			* number or color, which is cheaper to check than trying
			* every value type in turn.
			*/
			typeof value !== "number" && !complex.test(value) && complex.test(target)) value = getAnimatableNone(key, target);
			this.setBaseTarget(key, isMotionValue(value) ? value.get() : value);
		}
		return isMotionValue(value) ? value.get() : value;
	}
	/**
	* Set the base target to later animate back to. This is currently
	* only hydrated on creation and when we first read a value.
	*/
	setBaseTarget(key, value) {
		this.baseTarget[key] = value;
	}
	on(eventName, callback) {
		return (this.events[eventName] || (this.events[eventName] = new SubscriptionManager())).add(callback);
	}
	notify(eventName, ...args) {
		this.events[eventName]?.notify(...args);
	}
	scheduleRenderMicrotask() {
		microtask.render(this.renderNow);
	}
};
// node_modules/motion-dom/dist/es/render/dom/DOMVisualElement.mjs
var DOMVisualElement = class extends VisualElement {
	/**
	* Declared rather than implicit, as the implicit constructor compiles
	* to super(...arguments), which is slow to run per element.
	*/
	constructor(options, renderOptions) {
		super(options, renderOptions);
		this.KeyframeResolver = DOMKeyframesResolver;
	}
	sortInstanceNodePosition(a, b) {
		/**
		* compareDocumentPosition returns a bitmask, by using the bitwise &
		* we're returning true if 2 in that bitmask is set to true. 2 is set
		* to true if b precedes a.
		*/
		return a.compareDocumentPosition(b) & 2 ? 1 : -1;
	}
	getBaseTargetFromProps(props, key) {
		const style = props.style;
		return style ? style[key] : void 0;
	}
	/**
	* A transformTemplate is called even when no transform is set.
	*/
	queueAll(test) {
		super.queueAll(test);
		this.props.transformTemplate && this.queue(getTransformRender(this.current, this));
	}
	/**
	* Projection styles are written over the values, after any of them
	* is written.
	*/
	flush() {
		this.projection?.prepareFlush(this);
		super.flush();
		this.current && this.projection?.applyProjectionStyles(this.current.style, this.props.style);
	}
	handleChildMotionValue() {
		if (this.childSubscription) {
			this.childSubscription();
			delete this.childSubscription;
		}
		const { children } = this.props;
		if (isMotionValue(children)) this.childSubscription = children.on("change", (latest) => {
			if (this.current) this.current.textContent = `${latest}`;
		});
	}
};
// node_modules/motion-dom/dist/es/render/Feature.mjs
/**
* Feature base class for extending VisualElement functionality.
* Features are plugins that can be mounted/unmounted to add behavior
* like gestures, animations, or layout tracking.
*/
var Feature = class {
	constructor(node) {
		this.isMounted = false;
		this.node = node;
	}
	update() {}
};
// node_modules/motion-dom/dist/es/render/utils/is-forced-motion-value.mjs
function isForcedMotionValue(key, { layout, layoutId }) {
	return transformProps.has(key) || key.startsWith("origin") || (layout || layoutId !== void 0) && (!!scaleCorrectors[key] || key === "opacity");
}
// node_modules/motion-dom/dist/es/render/html/utils/scrape-motion-values.mjs
function scrapeMotionValuesFromProps$1(props, prevProps, visualElement) {
	const style = props.style;
	const prevStyle = prevProps?.style;
	const newValues = {};
	if (!style) return newValues;
	for (const key in style) if (isMotionValue(style[key]) || prevStyle && isMotionValue(prevStyle[key]) || isForcedMotionValue(key, props) || visualElement?.getValue(key)?.liveStyle !== void 0) newValues[key] = style[key];
	return newValues;
}
// node_modules/motion-dom/dist/es/render/html/HTMLVisualElement.mjs
function getComputedStyle$1(element) {
	return window.getComputedStyle(element);
}
var HTMLVisualElement = class extends DOMVisualElement {
	/**
	* Declared rather than implicit, as the implicit constructor compiles
	* to super(...arguments), which is slow to run per element.
	*/
	constructor(options, renderOptions) {
		super(options, renderOptions);
		this.type = "html";
		this.bind = addStyleValue;
	}
	mount(instance) {
		super.mount(instance);
	}
	readValueFromInstance(instance, key) {
		if (transformProps.has(key)) return this.projection?.isProjecting ? defaultTransformValue(key) : readTransformValue(instance, key);
		else {
			const computedStyle = getComputedStyle$1(instance);
			const value = (isCSSVariableName(key) ? computedStyle.getPropertyValue(key) : computedStyle[key]) || 0;
			return typeof value === "string" ? value.trim() : value;
		}
	}
	measureInstanceViewportBox(instance, { transformPagePoint }) {
		return measureViewportBox(instance, transformPagePoint);
	}
	scrapeMotionValuesFromProps(props, prevProps, visualElement) {
		return scrapeMotionValuesFromProps$1(props, prevProps, visualElement);
	}
};
// node_modules/motion-dom/dist/es/render/svg/utils/scrape-motion-values.mjs
function scrapeMotionValuesFromProps(props, prevProps, visualElement) {
	const newValues = scrapeMotionValuesFromProps$1(props, prevProps, visualElement);
	for (const key in props)
 /**
	* A MotionValue child is rendered as text content by
	* DOMVisualElement, so it mustn't also be written as an attribute.
	*/
	if (key !== "children" && (isMotionValue(props[key]) || isMotionValue(prevProps[key]))) {
		const targetKey = transformPropOrder.indexOf(key) !== -1 ? "attr" + key.charAt(0).toUpperCase() + key.substring(1) : key;
		newValues[targetKey] = props[key];
	}
	return newValues;
}
// node_modules/motion-dom/dist/es/render/svg/SVGVisualElement.mjs
var SVGVisualElement = class extends DOMVisualElement {
	/**
	* Declared rather than implicit, as the implicit constructor compiles
	* to super(...arguments), which is slow to run per element.
	*/
	constructor(options, renderOptions) {
		super(options, renderOptions);
		this.type = "svg";
		this.measureInstanceViewportBox = createBox;
		/**
		* Bound as svgEffect binds, so the two share this node.
		*/
		this.bind = addSVGValue;
	}
	getBaseTargetFromProps(props, key) {
		/**
		* An independent transform's base is never an attribute of the same
		* name, e.g. <rect x> is a position, not a translate. Like HTML it
		* comes from style, falling back to the transform's default.
		*/
		return transformProps.has(key) ? super.getBaseTargetFromProps(props, key) ?? defaultTransformValue(key) : props[key];
	}
	/**
	* An independent transform's origin is never read from the DOM, so it
	* starts from its latest or default value and renders on mount.
	*/
	getDefaultValue(key) {
		return transformProps.has(key) ? this.latestValues[key] ?? defaultTransformValue(key) : void 0;
	}
	readValueFromInstance(instance, key) {
		return readSVGValue(instance, key);
	}
	scrapeMotionValuesFromProps(props, prevProps, visualElement) {
		return scrapeMotionValuesFromProps(props, prevProps, visualElement);
	}
};
// node_modules/motion-dom/dist/es/render/utils/shallow-compare.mjs
function shallowCompare(next, prev) {
	if (!Array.isArray(prev)) return false;
	const prevLength = prev.length;
	if (prevLength !== next.length) return false;
	for (let i = 0; i < prevLength; i++) if (prev[i] !== next[i]) return false;
	return true;
}
// node_modules/motion-dom/dist/es/render/utils/animation-state.mjs
var reversePriorityOrder = /* @__PURE__ */ (() => [...variantPriorityOrder].reverse())();
/**
* protectedKeys and prevResolvedValues are replaced, never changed, so
* they can start as, and reset to, this one empty object.
*/
var empty = {};
/**
* The transition a value uses when it leaves a state (#1725): the state's
* own transition when `out: true`, or the `out` transition itself.
* Value-specific keys are resolved by animateTarget.
*/
var getOutTransition = (transition) => transition?.out === true ? transition : transition?.out;
/**
* Diffs the element's animation props (one layer per AnimationType, highest
* priority wins each value) against the previous call and starts animations
* for what changed.
*
* Uses `any` type for visualElement to avoid circular dependencies. It reads
* props, parent, presenceContext, variantChildren, enteringChildren,
* manuallyAnimateOnMount, blockInitialAnimation, getValue(),
* getBaseTargetFromProps(), baseTarget and initialValues.
*/
function createAnimationState(visualElement) {
	let animate = (animations) => Promise.all(animations.map(({ animation, options }) => animateVisualElement(visualElement, animation, options)));
	let state = createState();
	let isInitialRender = true;
	/**
	* After a reset (StrictMode, Suspense, AnimatePresence re-entry) the next
	* animateChanges() mounts again, but initial={false} no longer applies.
	*/
	let wasReset = false;
	function animateChanges(changedActiveType) {
		const { props, parent, manuallyAnimateOnMount } = visualElement;
		const { initial } = props;
		const isMounting = isInitialRender || wasReset;
		const animations = [];
		const resolveInitial = (definition = initial) => typeof definition !== "boolean" && resolveVariant(visualElement, Array.isArray(definition) ? definition[0] : definition, visualElement.presenceContext?.custom) || void 0;
		/**
		* Values removed from a type, mapped to the out transition of the
		* state they're leaving. A lower-priority type that defines them
		* animates them back, otherwise they fall back to a base target.
		* Created when a value is first removed, which most calls don't do.
		*/
		let removedKeys;
		/**
		* Values claimed by active, higher-priority types.
		*/
		let encounteredKeys = {};
		/**
		* Once a type has been deactivated, lower-priority variant labels
		* re-animate so variant children animate back too.
		*/
		let removedVariantIndex = 1e400;
		/**
		* Variant labels are inherited from the closest variant-controlling
		* ancestor, unless an element on the way has inherit={false}.
		*/
		let source = visualElement;
		do
			source = source.props.inherit !== false && source.parent;
		while (source && !source.isControllingVariants);
		/**
		* Mounting leaves initial, so values use its out transition. Like the
		* other types, variant children inherit initial's label.
		*/
		const initialOut = isMounting && getOutTransition(resolveInitial(initial ?? (source && source.props.initial))?.transition);
		reversePriorityOrder.forEach((type, i) => {
			const typeState = state[type];
			const ownProp = props[type];
			const inheritedProp = source && source.props[type];
			const prop = ownProp !== void 0 ? ownProp : isVariantLabel(inheritedProp) || inheritedProp === false ? inheritedProp : void 0;
			const propIsVariant = isVariantLabel(prop);
			const activeDelta = type === changedActiveType ? typeState.isActive : null;
			/**
			* Inherited labels are animated by the parent through
			* variantChildren, unless this element mounted after its parent.
			*/
			const isInherited = propIsVariant && ownProp === void 0 && !(isMounting && manuallyAnimateOnMount);
			/**
			* encounteredKeys is replaced rather than changed, so a type
			* that's skipped can share it. A type that's animated gets its
			* own copy below, as it adds its own keys.
			*/
			typeState.protectedKeys = encounteredKeys;
			if (!typeState.isActive && activeDelta === null || !prop && !typeState.prevProp || isAnimationControls(prop) || typeof prop === "boolean") return;
			/**
			* Set after the skip above, so deactivating a type that has nothing
			* to animate (e.g. whileTap with no prop) doesn't re-run the variants
			* below it.
			*/
			if (activeDelta === false) removedVariantIndex = i;
			/**
			* Don't re-resolve a running exit: a changed custom would start
			* new value animations that stop the originals, leaving the exit
			* promise unresolved and the element stuck in the DOM.
			*/
			if (type === "exit" && typeState.isActive && activeDelta !== true) {
				encounteredKeys = {
					...encounteredKeys,
					...typeState.prevResolvedValues
				};
				return;
			}
			const variantDidChange = checkVariantsDidChange(typeState.prevProp, prop);
			let shouldAnimateType = variantDidChange || propIsVariant && (activeDelta && !isInherited || i > removedVariantIndex);
			let handledRemovedValues = false;
			const definitionList = Array.isArray(prop) ? prop : [prop];
			const resolvedValues = {};
			let out;
			if (activeDelta !== false) for (const definition of definitionList) {
				const { transition, transitionEnd, ...target } = resolveVariant(visualElement, definition, getTypeCustom(visualElement, type)) || {};
				Object.assign(resolvedValues, target, transitionEnd);
				/**
				* One out transition per type. With a list of labels,
				* the last one that sets out applies to all its values.
				*/
				out = getOutTransition(transition) || out;
			}
			const { prevResolvedValues } = typeState;
			typeState.protectedKeys = { ...encounteredKeys };
			for (const key in {
				...prevResolvedValues,
				...resolvedValues
			}) {
				if (key in encounteredKeys) continue;
				const next = resolvedValues[key];
				const prev = prevResolvedValues[key];
				/**
				* Keyframes compare by value, but replay whenever the
				* variant label changed.
				*/
				const valueHasChanged = Array.isArray(next) && Array.isArray(prev) ? !shallowCompare(next, prev) || variantDidChange : next !== prev;
				let outTransition;
				if (valueHasChanged && (next === void 0 || next === null)) {
					/**
					* The highest-priority state a value leaves wins.
					*/
					removedKeys || (removedKeys = /* @__PURE__ */ new Map());
					removedKeys.has(key) || removedKeys.set(key, typeState.prevOut);
				} else if (valueHasChanged || next !== void 0 && removedKeys?.has(key)) {
					shouldAnimateType = true;
					outTransition = removedKeys?.get(key) || initialOut;
					if (removedKeys?.delete(key)) handledRemovedValues = true;
					typeState.needsAnimating[key] = true;
					const motionValue = visualElement.getValue(key);
					if (motionValue) motionValue.liveStyle = false;
				} else typeState.protectedKeys[key] = true;
				typeState.out[key] = outTransition;
			}
			typeState.prevProp = prop;
			typeState.prevResolvedValues = resolvedValues;
			typeState.prevOut = out;
			if (typeState.isActive) encounteredKeys = {
				...encounteredKeys,
				...resolvedValues
			};
			if (shouldAnimateType && (!(isInherited && variantDidChange) || handledRemovedValues)) for (const animation of definitionList) {
				const options = { type };
				/**
				* Elements that mount into an already-mounted parent
				* animate themselves, staggered by the parent variant's
				* delayChildren.
				*/
				if (typeof animation === "string" && isMounting && manuallyAnimateOnMount && parent?.enteringChildren) {
					const delayChildren = resolveVariant(parent, animation)?.transition?.delayChildren;
					options.delay = calcChildStagger(parent.enteringChildren, visualElement, delayChildren);
				}
				animations.push({
					animation,
					options
				});
			}
		});
		/**
		* Removed values that no lower-priority type defines animate back to
		* initial, then style, then the value as first read. If initial no
		* longer defines a value it once did, it stays where it is.
		*/
		if (removedKeys?.size) {
			const fallbackAnimation = {};
			const resolvedInitial = resolveInitial();
			let fallbackTransition = resolvedInitial?.transition;
			removedKeys.forEach((outTransition, key) => {
				if (outTransition) fallbackTransition = {
					...fallbackTransition || visualElement.getDefaultTransition(),
					[key]: outTransition
				};
				const motionValue = visualElement.getValue(key);
				if (motionValue) motionValue.liveStyle = true;
				const fromInitial = resolvedInitial && !Array.isArray(initial) ? resolvedInitial[key] : void 0;
				const fromProps = visualElement.getBaseTargetFromProps(props, key);
				fallbackAnimation[key] = (fromInitial !== void 0 ? fromInitial : fromProps !== void 0 && !isMotionValue(fromProps) ? fromProps : visualElement.initialValues[key] === void 0 ? visualElement.baseTarget[key] : void 0) ?? null;
			});
			if (fallbackTransition) fallbackAnimation.transition = fallbackTransition;
			animations.push({ animation: fallbackAnimation });
		}
		const blockAnimation = isMounting && visualElement.blockInitialAnimation || isInitialRender && !manuallyAnimateOnMount && (props.initial === false || props.initial === props.animate);
		isInitialRender = wasReset = false;
		return !blockAnimation && animations.length ? animate(animations) : Promise.resolve();
	}
	/**
	* Change whether a certain animation type is active.
	*/
	function setActive(type, isActive) {
		if (state[type].isActive === isActive) return Promise.resolve();
		visualElement.variantChildren?.forEach((child) => child.animationState?.setActive(type, isActive));
		state[type].isActive = isActive;
		const animations = animateChanges(type);
		for (const key in state) state[key].protectedKeys = empty;
		return animations;
	}
	return {
		animateVisualElement,
		setTarget,
		animateChanges,
		setActive,
		/**
		* Allows tests to inject a mocked animate function.
		* @internal
		*/
		setAnimateFunction: (makeAnimator) => {
			animate = makeAnimator(visualElement);
		},
		getState: () => state,
		reset: () => {
			state = createState();
			wasReset = true;
		}
	};
}
function checkVariantsDidChange(prev, next) {
	if (typeof next === "string") return next !== prev;
	else if (Array.isArray(next)) return !shallowCompare(next, prev);
	return false;
}
function createState() {
	const state = {};
	for (const type of variantPriorityOrder) state[type] = {
		isActive: type === "animate",
		protectedKeys: empty,
		needsAnimating: {},
		prevResolvedValues: empty,
		out: {}
	};
	return state;
}
// node_modules/motion-dom/dist/es/render/utils/build-props.mjs
/**
* A style that takes CSS variables as a CSSStyleDeclaration does.
*/
var styleTarget = { setProperty(name, value) {
	this[name] = value;
} };
/**
* The styles (and for SVG, attributes) a component renders its latest
* values as, before it has an element. They're written by the same
* functions that write them to the element once it has one.
*
* @param tagName - The tag of an SVG component. Leave out for HTML.
*/
function buildVisualProps(getRender, latestValues, props, tagName) {
	const attrs = {};
	/**
	* What the write functions use of an element. An SVG element is
	* told from an HTML one by having an `ownerSVGElement`.
	*/
	const element = {
		style: Object.create(styleTarget),
		attrs,
		tagName,
		ownerSVGElement: tagName && null,
		/**
		* A framework takes the dash attributes by their camel case
		* names.
		*/
		setAttribute: (name, value) => attrs[name.replace(/^stroke-d/, "strokeD")] = value,
		removeAttribute: (name) => delete attrs[name]
	};
	const node = {
		latestValues,
		getProps: () => props
	};
	for (const key in latestValues) {
		const render = getRender(element, node, key);
		render.shared || render();
	}
	props.transformTemplate && getTransformRender(element, node);
	for (const name in node.shared) node.shared[name]();
	return element;
}
// node_modules/motion-dom/dist/es/render/svg/utils/get-render.mjs
/**
* The function that writes `key` of a motion SVG component before it
* has an element, where there is no browser to say which values are
* CSS properties. The <svg> tag takes styles, bar `viewBox`. Any other
* tag takes attributes, bar the values that only work as styles.
*/
var getSVGRender = (element, node, key) => (element.tagName === "svg" ? key !== "viewBox" : cssStyleProperties.includes(key)) ? getStyleRender(element, node, key) : getSVGValueRender(element, node, key);
// node_modules/framer-motion/dist/es/motion/features/definitions.mjs
var isInitialized = false;
/**
* isEnabled runs for every feature on every render, so props are passed
* to some() as thisArg rather than captured by a new callback each time.
*/
function isSet(name) {
	return !!this[name];
}
/**
* Initialize feature definitions with isEnabled checks.
* This must be called before any motion components are rendered.
*/
function getInitializedFeatureDefinitions() {
	if (isInitialized) return getFeatureDefinitions();
	const featureProps = {
		animation: ["variants", ...variantPriorityOrder],
		exit: ["exit"],
		drag: ["drag", "dragControls"],
		focus: ["whileFocus"],
		hover: [
			"whileHover",
			"onHoverStart",
			"onHoverEnd"
		],
		tap: [
			"whileTap",
			"onTap",
			"onTapStart",
			"onTapCancel"
		],
		pan: [
			"onPan",
			"onPanStart",
			"onPanSessionStart",
			"onPanEnd"
		],
		inView: [
			"whileInView",
			"onViewportEnter",
			"onViewportLeave"
		],
		layout: ["layout", "layoutId"]
	};
	const initialFeatureDefinitions = {};
	for (const key in featureProps) {
		const propsList = featureProps[key];
		initialFeatureDefinitions[key] = { isEnabled: (props) => propsList.some(isSet, props) };
	}
	setFeatureDefinitions(initialFeatureDefinitions);
	isInitialized = true;
	return initialFeatureDefinitions;
}
// node_modules/framer-motion/dist/es/motion/features/load-features.mjs
function loadFeatures(features) {
	const featureDefinitions = getInitializedFeatureDefinitions();
	for (const key in features) featureDefinitions[key] = {
		...featureDefinitions[key],
		...features[key]
	};
}
// node_modules/framer-motion/dist/es/motion/features/animation/exit.mjs
var id = 0;
var ExitAnimationFeature = class extends Feature {
	constructor() {
		super(...arguments);
		this.id = id++;
	}
	update() {
		const { presenceContext, animationState } = this.node;
		if (!presenceContext || !animationState) return;
		/**
		* Register here, once there's an animation state. This feature
		* loads with AnimatePresence, so an `m` component can have it
		* before the features that animate arrive. A presence waits for
		* each child on its list, and this one couldn't run an exit.
		*/
		this.stop || (this.stop = presenceContext.register?.(this.id, this.node));
		const { isPresent, onExitComplete } = presenceContext;
		/**
		* Compare presence with our own exit, not the previous presence
		* context. An element can mount already exiting, for instance when
		* Suspense reveals it in the render that removed it, and then both
		* contexts have isPresent: false (#4049).
		*/
		if (isPresent === !this.exit) return;
		if (isPresent) {
			/**
			* When re-entering after the exit completed (element is at
			* rest), replay the enter animation from initial.
			*/
			if (this.exit === true) {
				const { initial } = this.node.getProps();
				if (initial && !Array.isArray(initial)) {
					const { transition, transitionEnd, ...target } = resolveVariant(this.node, initial) || {};
					for (const key in target) this.node.getValue(key)?.jump(target[key]);
				}
				/**
				* A re-entering element is no longer an initial child, so
				* AnimatePresence's initial={false} mustn't block its enter.
				*/
				this.node.blockInitialAnimation = false;
				animationState.reset();
				animationState.animateChanges();
			} else animationState.setActive("exit", false);
			this.exit = void 0;
			return;
		}
		const exit = this.exit = animationState.setActive("exit", true);
		if (onExitComplete) exit.then(() => {
			/**
			* An exit can resolve after the element has re-entered, e.g.
			* when its final tick lands in the stop() of the enter.
			*/
			if (this.exit !== exit) return;
			this.exit = true;
			onExitComplete(this.id);
		});
	}
	mount() {
		this.update();
	}
	unmount() {
		this.stop?.();
		this.stop = void 0;
	}
};
// node_modules/framer-motion/dist/es/motion/features/animation/load-exit.mjs
var isLoaded = false;
/**
* Give every motion component the feature that runs `exit` animations.
*
* An exit only runs for a component that something keeps mounted after
* React would remove it. So the code that can do that calls this, and an
* app without that code doesn't bundle the feature.
*/
var loadExitFeature = () => {
	if (isLoaded) return;
	isLoaded = true;
	loadFeatures({ exit: { Feature: ExitAnimationFeature } });
};
// node_modules/framer-motion/dist/es/context/MotionConfigContext.mjs
/**
* @public
*/
var MotionConfigContext = /* @__PURE__ */ import_react.createContext({
	transformPagePoint: (p) => p,
	isStatic: false,
	reducedMotion: "never"
});
// node_modules/framer-motion/dist/es/utils/use-composed-ref.mjs
/**
* Taken from https://github.com/radix-ui/primitives/blob/main/packages/react/compose-refs/src/compose-refs.tsx
*/
/**
* Set a given ref to a given value
* This utility takes care of different types of refs: callback refs and RefObject(s)
*/
function setRef(ref, value) {
	if (typeof ref === "function") return ref(value);
	else if (ref !== null && ref !== void 0) ref.current = value;
}
/**
* A utility to compose multiple refs together
* Accepts callback refs and RefObject(s)
*/
function composeRefs(...refs) {
	return (node) => {
		let hasCleanup = false;
		const cleanups = refs.map((ref) => {
			const cleanup = setRef(ref, node);
			if (!hasCleanup && typeof cleanup === "function") hasCleanup = true;
			return cleanup;
		});
		if (hasCleanup) return () => {
			for (let i = 0; i < cleanups.length; i++) {
				const cleanup = cleanups[i];
				if (typeof cleanup === "function") cleanup();
				else setRef(refs[i], null);
			}
		};
	};
}
/**
* A custom hook that composes multiple refs
* Accepts callback refs and RefObject(s)
*/
function useComposedRefs(...refs) {
	return import_react.useCallback(composeRefs(...refs), refs);
}
// node_modules/framer-motion/dist/es/components/AnimatePresence/PopChild.mjs
var import_jsx_runtime = require_jsx_runtime();
/**
* How much an element's transforms, and its ancestors', scale it on screen.
*/
var measureScale = (element) => {
	const { width, height } = element?.getBoundingClientRect() || {};
	return [width / element?.offsetWidth || 1, height / element?.offsetHeight || 1];
};
/**
* The element's position in the space it scrolls in, as the projection
* system measures it (see measurePageBox and removeElementScroll): its
* viewport position, plus its scroll containers' scroll (across shadow
* roots), plus the window's (the root's) scroll. Like checkIsScrollRoot, a
* fixed ancestor is a scroll root: it doesn't scroll with anything above it,
* so a fixed container is measured relative to the viewport.
*
* So a scroll position clamped by content shrinking reads as the element
* moving only if it doesn't scroll with that content.
*
* Scroll offsets are in their container's coordinate space, so are scaled
* onto the screen, and the result is returned in the offsetParent's
* coordinate space, which the pop rule's offsets are in.
*/
var measurePoint = (element) => {
	let { left, top } = element.getBoundingClientRect();
	let node = element;
	while (node = node.parentElement || node.parentNode?.host) {
		const { scrollLeft, scrollTop } = node;
		if (scrollLeft || scrollTop) {
			const [x, y] = measureScale(node);
			left += scrollLeft * x;
			top += scrollTop * y;
		}
		if (getComputedStyle(node).position === "fixed") break;
	}
	const [x, y] = measureScale(element.offsetParent);
	return [left / x, top / y];
};
/**
* Measurement functionality has to be within a separate component
* to leverage snapshot lifecycle.
*/
var PopChildMeasure = class extends import_react.Component {
	getSnapshotBeforeUpdate(prevProps) {
		const element = this.props.getElement();
		if (isHTMLElement(element) && prevProps.isPresent && !this.props.isPresent && this.props.pop !== false) {
			const parent = element.offsetParent;
			const parentWidth = isHTMLElement(parent) ? parent.offsetWidth || 0 : 0;
			const parentHeight = isHTMLElement(parent) ? parent.offsetHeight || 0 : 0;
			const computedStyle = getComputedStyle(element);
			const size = this.props.sizeRef.current;
			size.height = parseFloat(computedStyle.height);
			size.width = parseFloat(computedStyle.width);
			size.top = element.offsetTop;
			size.left = element.offsetLeft;
			size.right = parentWidth - size.width - size.left;
			size.bottom = parentHeight - size.height - size.top;
			size.direction = computedStyle.direction;
			size.point = measurePoint(element);
		}
		return null;
	}
	/**
	* Required with getSnapshotBeforeUpdate to stop React complaining.
	*/
	componentDidUpdate() {}
	render() {
		return this.props.children;
	}
};
function PopChild({ children, isPresent, anchorX, anchorY, root, pop, popNode }) {
	const id = import_react.useId();
	const ref = import_react.useRef(null);
	const size = import_react.useRef({
		width: 0,
		height: 0,
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		direction: "ltr"
	});
	const { nonce } = import_react.useContext(MotionConfigContext);
	const composedRef = useComposedRefs(ref, pop !== false ? children.props?.ref ?? children?.ref : void 0);
	/**
	* The child's element: the one our ref reached or, if the child can't
	* be given a ref (for instance a function component that doesn't
	* forward it), its outermost motion component's element (#2503).
	*/
	const getElement = () => ref.current || popNode?.current?.current;
	const insertPopRule = (sheet) => {
		const { width, height, top, left, right, bottom, direction } = size.current;
		const isRTL = direction === "rtl";
		const x = anchorX === "left" ? isRTL ? `right:${right}` : `left:${left}` : isRTL ? `left:${left}` : `right:${right}`;
		const y = anchorY === "bottom" ? `bottom:${bottom}` : `top:${top}`;
		sheet?.insertRule(`[data-motion-pop-id="${id}"]{position:absolute!important;width:${width}px!important;height:${height}px!important;${x}px!important;${y}px!important}`);
	};
	/**
	* We create and inject a style block so we can apply this explicit
	* sizing in a non-destructive manner by just deleting the style block.
	*
	* We can't apply size via render as the measurement happens
	* in getSnapshotBeforeUpdate (post-render), likewise if we apply the
	* styles directly on the DOM node, we might be overwriting
	* styles set via the style prop.
	*/
	import_react.useInsertionEffect(() => {
		const { width, height } = size.current;
		const element = getElement();
		if (isPresent || !element) return;
		/**
		* An exiting element can't be focused, clicked or read by
		* assistive tech. Unless it already was, it stops being inert if
		* it re-enters.
		*/
		const wasInert = element.hasAttribute("inert");
		const restoreInert = () => {
			wasInert || element.removeAttribute("inert");
		};
		element.setAttribute("inert", "");
		if (pop === false || !width || !height) return restoreInert;
		element.dataset.motionPopId = id;
		/**
		* Use the element's own document so this works when rendering
		* into another window or iframe (e.g. via window.open()).
		*/
		const doc = element.ownerDocument;
		const style = doc.createElement("style");
		if (nonce) style.nonce = nonce;
		const parent = root ?? doc.head;
		parent.appendChild(style);
		insertPopRule(style.sheet);
		/**
		* Popping the element out of the layout can move its offsetParent,
		* which we've pinned it to. For instance, a bottom-anchored or
		* centred container shrinks around its remaining children (#2348).
		* So once the whole commit is in the DOM, measure how far the
		* element moved and offset it back.
		*
		* This runs on the microtask frameloop, so before paint even if
		* this commit happens within an animation frame. Every popped
		* element is measured in its first step, then corrected at the
		* start of the read step: before the projection system, which
		* schedules its layout measurement there from layout effects, so
		* layout animations see the corrected position.
		*/
		let dx = 0;
		let dy = 0;
		microtask.setup(() => {
			const [x, y] = measurePoint(element);
			dx = size.current.point[0] - x;
			dy = size.current.point[1] - y;
		});
		microtask.read(() => {
			/**
			* The style has no sheet if it's been removed since, because
			* the element is present again.
			*/
			const { sheet } = style;
			if (!sheet || !dx && !dy) return;
			const s = size.current;
			s.left += dx;
			s.right -= dx;
			s.top += dy;
			s.bottom -= dy;
			sheet.deleteRule(0);
			insertPopRule(sheet);
		});
		return () => {
			restoreInert();
			element.removeAttribute("data-motion-pop-id");
			if (parent.contains(style)) parent.removeChild(style);
		};
	}, [isPresent]);
	return import_jsx_runtime.jsx(PopChildMeasure, {
		isPresent,
		getElement,
		sizeRef: size,
		pop,
		children: pop === false ? children : import_react.cloneElement(children, { ref: composedRef })
	});
}
// node_modules/framer-motion/dist/es/components/AnimatePresence/PresenceChild.mjs
var PresenceChild = ({ children, initial, isPresent, onExitComplete, custom, presenceAffectsLayout, mode, anchorX, anchorY, root }) => {
	/**
	* Motion components only bundle the feature that runs `exit` animations
	* when they bundle all their features. The rest get it here, before
	* any of them renders inside this component.
	*/
	loadExitFeature();
	const presenceChildren = useConstant(newChildrenMap);
	const id = import_react.useId();
	/**
	* The outermost motion component within this child. popLayout falls
	* back to its element when the child can't be given a ref, for instance
	* a function component that doesn't forward refs (#2503).
	*/
	const popNode = import_react.useRef();
	const isPresentRef = import_react.useRef(isPresent);
	const onExitCompleteRef = import_react.useRef(onExitComplete);
	useIsomorphicLayoutEffect(() => {
		isPresentRef.current = isPresent;
		onExitCompleteRef.current = onExitComplete;
	});
	let isReusedContext = true;
	let context = import_react.useMemo(() => {
		isReusedContext = false;
		return {
			id,
			initial,
			isPresent,
			custom,
			onExitComplete: (childId) => {
				presenceChildren.set(childId, true);
				for (const isComplete of presenceChildren.values()) if (!isComplete) return;
				onExitComplete && onExitComplete();
			},
			register: (childId, node) => {
				presenceChildren.set(childId, false);
				if (node && node.parent?.presenceContext?.id !== id) popNode.current = node;
				return () => {
					presenceChildren.delete(childId);
					!isPresentRef.current && !presenceChildren.size && onExitCompleteRef.current?.();
				};
			}
		};
	}, [
		isPresent,
		presenceChildren,
		onExitComplete
	]);
	/**
	* If the presence of a child affects the layout of the components around it,
	* we want to make a new context value to ensure they get re-rendered
	* so they can detect that layout change.
	*/
	if (presenceAffectsLayout && isReusedContext) context = { ...context };
	import_react.useMemo(() => {
		presenceChildren.forEach((_, key) => presenceChildren.set(key, false));
	}, [isPresent]);
	/**
	* If there's no `motion` components to fire exit animations, we want to remove this
	* component immediately.
	*/
	import_react.useEffect(() => {
		!isPresent && !presenceChildren.size && onExitComplete && onExitComplete();
	}, [isPresent]);
	children = import_jsx_runtime.jsx(PopChild, {
		pop: mode === "popLayout",
		isPresent,
		anchorX,
		anchorY,
		root,
		popNode,
		children
	});
	return import_jsx_runtime.jsx(PresenceContext.Provider, {
		value: context,
		children
	});
};
function newChildrenMap() {
	return /* @__PURE__ */ new Map();
}
// node_modules/framer-motion/dist/es/components/AnimatePresence/use-presence.mjs
/**
* When a component is the child of `AnimatePresence`, it can use `usePresence`
* to access information about whether it's still present in the React tree.
*
* ```jsx
* import { usePresence } from "framer-motion"
*
* export const Component = () => {
*   const [isPresent, safeToRemove] = usePresence()
*
*   useEffect(() => {
*     !isPresent && setTimeout(safeToRemove, 1000)
*   }, [isPresent])
*
*   return <div />
* }
* ```
*
* If `isPresent` is `false`, it means that a component has been removed from the tree,
* but `AnimatePresence` won't really remove it until `safeToRemove` has been called.
*
* @public
*/
function usePresence(subscribe = true) {
	const context = import_react.useContext(PresenceContext);
	if (context === null) return [true, null];
	const { isPresent, onExitComplete, register } = context;
	const id = import_react.useId();
	import_react.useEffect(() => {
		if (subscribe) return register(id);
	}, [subscribe]);
	const safeToRemove = import_react.useCallback(() => subscribe && onExitComplete && onExitComplete(id), [
		id,
		onExitComplete,
		subscribe
	]);
	return !isPresent && onExitComplete ? [false, safeToRemove] : [true];
}
// node_modules/framer-motion/dist/es/components/AnimatePresence/utils.mjs
var getChildKey = (child) => child.key || "";
function onlyElements(children) {
	const filtered = [];
	import_react.Children.forEach(children, (child) => {
		if (import_react.isValidElement(child)) filtered.push(child);
	});
	return filtered;
}
// node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs
/**
* `AnimatePresence` enables the animation of components that have been removed from the tree.
*
* When adding/removing more than a single child, every child **must** be given a unique `key` prop.
*
* Any `motion` components that have an `exit` property defined will animate out when removed from
* the tree.
*
* ```jsx
* import { motion, AnimatePresence } from 'framer-motion'
*
* export const Items = ({ items }) => (
*   <AnimatePresence>
*     {items.map(item => (
*       <motion.div
*         key={item.id}
*         initial={{ opacity: 0 }}
*         animate={{ opacity: 1 }}
*         exit={{ opacity: 0 }}
*       />
*     ))}
*   </AnimatePresence>
* )
* ```
*
* You can sequence exit animations throughout a tree using variants.
*
* If a child contains multiple `motion` components with `exit` props, it will only unmount the child
* once all `motion` components have finished animating out. Likewise, any components using
* `usePresence` all need to call `safeToRemove`.
*
* @public
*/
var AnimatePresence = ({ children, custom, initial = true, onExitComplete, presenceAffectsLayout = true, mode = "sync", propagate = false, anchorX = "left", anchorY = "top", root }) => {
	const [isParentPresent, safeToRemove] = usePresence(propagate);
	/**
	* Filter any children that aren't ReactElements. We can only track components
	* between renders with a props.key.
	*/
	const presentChildren = import_react.useMemo(() => onlyElements(children), [children]);
	/**
	* Track the keys of the currently rendered children. This is used to
	* determine which children are exiting.
	*/
	const presentKeys = propagate && !isParentPresent ? [] : presentChildren.map(getChildKey);
	/**
	* If `initial={false}` we only want to pass this to components in the first render.
	*/
	const isInitialRender = import_react.useRef(true);
	/**
	* Track which exiting children have finished animating out.
	*/
	const exitComplete = useConstant(() => /* @__PURE__ */ new Map());
	/**
	* Track which components are currently processing exit to prevent duplicate processing.
	*/
	const exitingComponents = import_react.useRef(/* @__PURE__ */ new Set());
	/**
	* Save children to render as React state. To ensure this component is concurrent-safe,
	* we check for exiting children via an effect.
	*/
	const [diffedChildren, setDiffedChildren] = import_react.useState(presentChildren);
	const [renderedChildren, setRenderedChildren] = import_react.useState(presentChildren);
	useIsomorphicLayoutEffect(() => {
		if (propagate && !isParentPresent && !renderedChildren.length) safeToRemove?.();
	}, [
		isParentPresent,
		propagate,
		renderedChildren.length,
		safeToRemove
	]);
	/**
	* When every exit completes, we re-render to remove the exited children
	* and store onExitComplete here. It fires from the cleanup of an effect
	* keyed on the rendered children, so it runs in the commit that removes
	* them (or when we unmount), after their own effect cleanups.
	*/
	const pendingExitComplete = import_react.useRef();
	import_react.useEffect(() => () => {
		const callback = pendingExitComplete.current;
		pendingExitComplete.current = void 0;
		callback?.();
	}, [renderedChildren]);
	useIsomorphicLayoutEffect(() => {
		isInitialRender.current = false;
		/**
		* Update complete status of exiting children.
		*/
		for (let i = 0; i < renderedChildren.length; i++) {
			const key = getChildKey(renderedChildren[i]);
			if (!presentKeys.includes(key)) {
				if (exitComplete.get(key) !== true) exitComplete.set(key, false);
			} else {
				exitComplete.delete(key);
				exitingComponents.current.delete(key);
			}
		}
	}, [
		renderedChildren,
		presentKeys.length,
		presentKeys.join("-")
	]);
	const exitingChildren = [];
	if (presentChildren !== diffedChildren) {
		let nextChildren = [...presentChildren];
		/**
		* Loop through all the currently rendered components and decide which
		* are exiting.
		*
		* Exiting children are reinserted directly after the child they
		* previously followed. Splicing at their index within the previously
		* rendered children, as we used to, indexes into the wrong list: it
		* can interleave them with entering children and push present children
		* to new positions, remounting them (#3746).
		*/
		let insertionIndex = 0;
		for (const child of renderedChildren) {
			const presentIndex = presentKeys.indexOf(getChildKey(child));
			if (presentIndex === -1) {
				nextChildren.splice(insertionIndex++, 0, child);
				exitingChildren.push(child);
			} else insertionIndex = presentIndex + exitingChildren.length + 1;
		}
		/**
		* Once every exiting child has finished animating out, remove them
		* all at once. Otherwise, if we're in "wait" mode, we want to only
		* render the exiting children until they've all exited.
		*/
		if (exitingChildren.every((child) => exitComplete.get(getChildKey(child)))) nextChildren = presentChildren;
		else if (mode === "wait") nextChildren = exitingChildren;
		setRenderedChildren(onlyElements(nextChildren));
		setDiffedChildren(presentChildren);
		/**
		* Early return to ensure once we've set state with the latest diffed
		* children, we can immediately re-render.
		*/
		return null;
	}
	/**
	* If we've been provided a forceRender function by the LayoutGroupContext,
	* we can use it to force a re-render amongst all surrounding components once
	* all components have finished animating out.
	*/
	const { forceRender } = import_react.useContext(LayoutGroupContext);
	return import_jsx_runtime.jsx(import_jsx_runtime.Fragment, { children: renderedChildren.map((child) => {
		const key = getChildKey(child);
		const isPresent = propagate && !isParentPresent ? false : presentChildren === renderedChildren || presentKeys.includes(key);
		const onExit = () => {
			if (exitingComponents.current.has(key)) return;
			if (exitComplete.has(key)) {
				exitingComponents.current.add(key);
				exitComplete.set(key, true);
			} else return;
			let isEveryExitComplete = true;
			exitComplete.forEach((isExitComplete) => {
				if (!isExitComplete) isEveryExitComplete = false;
			});
			if (isEveryExitComplete) {
				forceRender?.();
				/**
				* Re-diff rather than setting the children to render
				* directly: this update can be applied after a
				* transition has committed new children, so any
				* children read now could be stale by then.
				*/
				setDiffedChildren([]);
				propagate && safeToRemove?.();
				pendingExitComplete.current = onExitComplete;
			}
		};
		return import_jsx_runtime.jsx(PresenceChild, {
			isPresent,
			initial: !isInitialRender.current || initial ? void 0 : false,
			custom,
			presenceAffectsLayout,
			mode,
			root,
			onExitComplete: isPresent ? void 0 : onExit,
			anchorX,
			anchorY,
			children: child
		}, key);
	}) });
};
// node_modules/framer-motion/dist/es/context/LazyContext.mjs
var LazyContext = /* @__PURE__ */ import_react.createContext({ strict: false });
// node_modules/framer-motion/dist/es/components/LazyMotion/index.mjs
/**
* Used in conjunction with the `m` component to reduce bundle size.
*
* `m` is a version of the `motion` component that only loads functionality
* critical for the initial render.
*
* `LazyMotion` can then be used to either synchronously or asynchronously
* load animation and gesture support.
*
* ```jsx
* // Synchronous loading
* import { LazyMotion, m, domAnimation } from "framer-motion"
*
* function App() {
*   return (
*     <LazyMotion features={domAnimation}>
*       <m.div animate={{ scale: 2 }} />
*     </LazyMotion>
*   )
* }
*
* // Asynchronous loading
* import { LazyMotion, m } from "framer-motion"
*
* function App() {
*   return (
*     <LazyMotion features={() => import('./path/to/domAnimation')}>
*       <m.div animate={{ scale: 2 }} />
*     </LazyMotion>
*   )
* }
* ```
*
* @public
*/
function LazyMotion({ children, features, strict = false }) {
	const [, setIsLoaded] = import_react.useState(!isLazyBundle(features));
	const loadedRenderer = import_react.useRef(void 0);
	/**
	* If this is a synchronous load, load features immediately
	*/
	if (!isLazyBundle(features)) {
		const { renderer, ...loadedFeatures } = features;
		loadedRenderer.current = renderer;
		loadFeatures(loadedFeatures);
	}
	import_react.useEffect(() => {
		if (isLazyBundle(features)) features().then(({ renderer, ...loadedFeatures }) => {
			loadFeatures(loadedFeatures);
			loadedRenderer.current = renderer;
			/**
			* Use a transition so React can finish hydrating any
			* pending Suspense boundaries before re-rendering, rather
			* than discarding their server HTML.
			*/
			import_react.startTransition(() => setIsLoaded(true));
		}, noop);
	}, []);
	return import_jsx_runtime.jsx(LazyContext.Provider, {
		value: {
			renderer: loadedRenderer.current,
			strict
		},
		children
	});
}
function isLazyBundle(features) {
	return typeof features === "function";
}
// node_modules/framer-motion/dist/es/components/MotionConfig/index.mjs
/**
* `MotionConfig` is used to set configuration options for all children `motion` components.
*
* ```jsx
* import { motion, MotionConfig } from "framer-motion"
*
* export function App() {
*   return (
*     <MotionConfig transition={{ type: "spring" }}>
*       <motion.div animate={{ x: 100 }} />
*     </MotionConfig>
*   )
* }
* ```
*
* @public
*/
function MotionConfig({ children, ...config }) {
	/**
	* Inherit props from any parent MotionConfig components
	*/
	const parentConfig = import_react.useContext(MotionConfigContext);
	config = {
		...parentConfig,
		...config
	};
	config.transition = resolveTransition(config.transition, parentConfig.transition);
	/**
	* Don't allow isStatic to change between renders as it affects how many hooks
	* motion components fire.
	*/
	config.isStatic = useConstant(() => config.isStatic);
	/**
	* Creating a new config context object will re-render every `motion` component
	* every time it renders. So we only want to create a new one sparingly.
	*/
	const context = import_react.useMemo(() => config, [
		JSON.stringify(config.transition),
		config.transformPagePoint,
		config.reducedMotion,
		config.skipAnimations,
		config.isValidProp
	]);
	return import_jsx_runtime.jsx(MotionConfigContext.Provider, {
		value: context,
		children
	});
}
// node_modules/framer-motion/dist/es/context/MotionContext/index.mjs
var MotionContext = /* @__PURE__ */ import_react.createContext({});
// node_modules/framer-motion/dist/es/context/MotionContext/utils.mjs
function getCurrentTreeVariants(props, context) {
	if (isControllingVariants(props)) {
		const { initial, animate } = props;
		return {
			initial: initial === false || isVariantLabel(initial) ? initial : void 0,
			animate: isVariantLabel(animate) ? animate : void 0
		};
	}
	return props.inherit !== false ? context : {};
}
// node_modules/framer-motion/dist/es/context/MotionContext/create.mjs
function useCreateMotionContext(props) {
	const { initial, animate } = getCurrentTreeVariants(props, import_react.useContext(MotionContext));
	return import_react.useMemo(() => ({
		initial,
		animate
	}), [variantLabelsAsDependency(initial), variantLabelsAsDependency(animate)]);
}
function variantLabelsAsDependency(prop) {
	return Array.isArray(prop) ? prop.join(" ") : prop;
}
// node_modules/framer-motion/dist/es/render/html/use-props.mjs
function copyRawValuesOnly(target, source, props) {
	for (const key in source) if (!isMotionValue(source[key]) && !isForcedMotionValue(key, props)) target[key] = source[key];
}
function useInitialMotionValues(props, visualState) {
	return import_react.useMemo(() => ({ ...buildVisualProps(getStyleRender, visualState, props).style }), [visualState]);
}
function useStyle(props, visualState) {
	const styleProp = props.style || {};
	const style = {};
	/**
	* Copy non-Motion Values straight into style
	*/
	copyRawValuesOnly(style, styleProp, props);
	Object.assign(style, useInitialMotionValues(props, visualState));
	return style;
}
function useHTMLProps(props, visualState) {
	const htmlProps = {};
	const style = useStyle(props, visualState);
	if (props.drag && props.dragListener !== false) {
		htmlProps.draggable = false;
		style.userSelect = style.WebkitUserSelect = style.WebkitTouchCallout = "none";
		style.touchAction = props.drag === true ? "none" : `pan-${props.drag === "x" ? "y" : "x"}`;
	}
	if (props.tabIndex === void 0 && (props.onTap || props.onTapStart || props.whileTap)) htmlProps.tabIndex = 0;
	htmlProps.style = style;
	return htmlProps;
}
// node_modules/framer-motion/dist/es/render/svg/use-props.mjs
function useSVGProps(props, visualState, _isStatic, Component) {
	const visualProps = import_react.useMemo(() => {
		const { attrs, style } = buildVisualProps(getSVGRender, visualState, props, Component);
		return {
			...attrs,
			style: { ...style }
		};
	}, [visualState]);
	if (props.style) {
		/**
		* Build a fresh style each render rather than writing back into
		* the memoised visualProps, which would carry the previous
		* render's raw styles over (and above) the latest ones.
		*/
		const style = {};
		copyRawValuesOnly(style, props.style, props);
		return {
			...visualProps,
			style: {
				...style,
				...visualProps.style
			}
		};
	}
	return visualProps;
}
// node_modules/framer-motion/dist/es/motion/utils/valid-prop.mjs
/**
* A list of all valid MotionProps.
*
* @privateRemarks
* This doesn't throw if a `MotionProp` name is missing - it should.
*/
var validMotionProps = /* @__PURE__ */ new Set([
	"animate",
	"exit",
	"variants",
	"initial",
	"style",
	"values",
	"transition",
	"transformTemplate",
	"custom",
	"inherit",
	"onBeforeLayoutMeasure",
	"onAnimationStart",
	"onAnimationComplete",
	"onUpdate",
	"onDragStart",
	"onDrag",
	"onDragEnd",
	"onMeasureDragConstraints",
	"onDirectionLock",
	"onDragTransitionEnd",
	"_dragX",
	"_dragY",
	"onHoverStart",
	"onHoverEnd",
	"onViewportEnter",
	"onViewportLeave",
	"globalTapTarget",
	"tap",
	"propagate",
	"ignoreStrict",
	"viewport",
	"pinch"
]);
/**
* Check whether a prop name is a valid `MotionProp` key.
*
* @param key - Name of the property to check
* @returns `true` is key is a valid `MotionProp`.
*
* @public
*/
function isValidMotionProp(key) {
	return key.startsWith("while") || key.startsWith("drag") && key !== "draggable" || key.startsWith("layout") || key.startsWith("onTap") || key.startsWith("onPan") || key.startsWith("onLayout") || validMotionProps.has(key);
}
// node_modules/framer-motion/dist/es/render/dom/utils/filter-props.mjs
function shouldForward(key, isValidProp) {
	return key.startsWith("on") ? !isValidMotionProp(key) : isValidProp?.(key) ?? !isValidMotionProp(key);
}
function filterProps(props, isDom, forwardMotionProps, isValidProp) {
	const filteredProps = {};
	for (const key in props) {
		/**
		* values is considered a valid prop by Emotion, so if it's present
		* this will be rendered out to the DOM unless explicitly filtered.
		*
		* We check the type as it could be used with the `feColorMatrix`
		* element, which we support.
		*/
		if (key === "values" && typeof props.values === "object") continue;
		if (isMotionValue(props[key])) continue;
		/**
		* `fx` marks the element for a canvas layer to draw. React doesn't
		* render `true` as an attribute.
		*/
		if (key === "fx") {
			if (props.fx) filteredProps.fx = "";
			continue;
		}
		if (shouldForward(key, isValidProp) || forwardMotionProps === true && isValidMotionProp(key) || !isDom && !isValidMotionProp(key) || props["draggable"] && key.startsWith("onDrag")) filteredProps[key] = props[key];
	}
	return filteredProps;
}
// node_modules/framer-motion/dist/es/render/svg/lowercase-elements.mjs
/**
* We keep these listed separately as we use the lowercase tag names as part
* of the runtime bundle to detect SVG components
*/
var lowercaseSVGElements = [
	"animate",
	"circle",
	"defs",
	"desc",
	"ellipse",
	"g",
	"image",
	"line",
	"filter",
	"marker",
	"mask",
	"metadata",
	"path",
	"pattern",
	"polygon",
	"polyline",
	"rect",
	"stop",
	"switch",
	"symbol",
	"svg",
	"text",
	"tspan",
	"use",
	"view"
];
// node_modules/framer-motion/dist/es/render/dom/utils/is-svg-component.mjs
function isSVGComponent(Component) {
	if (
	/**
	* If it's not a string, it's a custom React component. Currently we only support
	* HTML custom React components.
	*/
	typeof Component !== "string" || 
	/**
	* If it contains a dash, the element is a custom HTML webcomponent.
	*/
	Component.includes("-")) return false;
	else if (
	/**
	* If it's in our list of lowercase SVG tags, it's an SVG component
	*/
	lowercaseSVGElements.indexOf(Component) > -1 || 
	/**
	* If it contains a capital letter, it's an SVG component
	*/
	/[A-Z]/u.test(Component)) return true;
	return false;
}
// node_modules/framer-motion/dist/es/render/dom/use-render.mjs
function useRender(Component, props, ref, { latestValues }, isStatic, forwardMotionProps = false, isSVG, isValidProp) {
	const visualProps = (isSVG ?? isSVGComponent(Component) ? useSVGProps : useHTMLProps)(props, latestValues, isStatic, Component);
	const filteredProps = filterProps(props, typeof Component === "string", forwardMotionProps, isValidProp);
	/**
	* If component has been handed a motion value as its child,
	* memoise its initial value and render that. Subsequent updates
	* will be handled by the onChange handler
	*/
	const { children } = props;
	const renderedChildren = import_react.useMemo(() => isMotionValue(children) ? children.get() : children, [children]);
	return import_react.createElement(Component, Component !== import_react.Fragment ? {
		...filteredProps,
		...visualProps,
		ref,
		children: renderedChildren
	} : { children: renderedChildren });
}
// node_modules/framer-motion/dist/es/motion/utils/use-visual-state.mjs
function makeState({ scrapeMotionValuesFromProps }, props, context, presenceContext) {
	const motionValues = {};
	return {
		latestValues: makeLatestValues(props, context, presenceContext, scrapeMotionValuesFromProps, motionValues),
		motionValues
	};
}
function makeLatestValues(props, context, presenceContext, scrapeMotionValues, rendered) {
	const values = {};
	const motionValues = scrapeMotionValues(props, {});
	for (const key in motionValues) values[key] = rendered[key] = resolveMotionValue(motionValues[key]);
	let { initial, animate } = props;
	const isControllingVariants$1 = isControllingVariants(props);
	const isVariantNode$1 = isVariantNode(props);
	if (context && isVariantNode$1 && !isControllingVariants$1 && props.inherit !== false) {
		if (initial === void 0) initial = context.initial;
		if (animate === void 0) animate = context.animate;
	}
	let isInitialAnimationBlocked = presenceContext ? presenceContext.initial === false : false;
	isInitialAnimationBlocked = isInitialAnimationBlocked || initial === false;
	const variantToSet = isInitialAnimationBlocked ? animate : initial;
	if (variantToSet && typeof variantToSet !== "boolean" && !isAnimationControls(variantToSet)) {
		const list = Array.isArray(variantToSet) ? variantToSet : [variantToSet];
		for (let i = 0; i < list.length; i++) {
			const resolved = resolveVariantFromProps(props, list[i]);
			if (resolved) {
				const { transitionEnd, transition, ...target } = resolved;
				for (const key in target) {
					let valueTarget = target[key];
					if (Array.isArray(valueTarget)) {
						/**
						* Take final keyframe if the initial animation is blocked because
						* we want to initialise at the end of that blocked animation.
						*/
						const index = isInitialAnimationBlocked ? valueTarget.length - 1 : 0;
						valueTarget = valueTarget[index];
					}
					if (valueTarget !== null)
 /**
					* Opacity 0 renders as 0.001 on the server and at the
					* first mount. Browsers don't count content at
					* opacity 0 as painted, and a compositor opacity
					* animation never repaints it on the main thread, so
					* FCP and LCP would wait for the animation's end. A
					* motion value given in style keeps its own value.
					* A blocked initial animation keeps 0, as that is the
					* value it rests at, and Chrome rasters content at
					* 0.001 but not at 0.
					*/
					values[key] = key === "opacity" && valueTarget === 0 && !isInitialAnimationBlocked && !motionValues.opacity ? .001 : valueTarget;
				}
				for (const key in transitionEnd) values[key] = transitionEnd[key];
			}
		}
	}
	return values;
}
var makeUseVisualState = (config) => (props, isStatic) => {
	const context = import_react.useContext(MotionContext);
	const presenceContext = import_react.useContext(PresenceContext);
	const make = () => makeState(config, props, context, presenceContext);
	return isStatic ? make() : useConstant(make);
};
// node_modules/framer-motion/dist/es/render/html/use-html-visual-state.mjs
var useHTMLVisualState = /*@__PURE__*/ makeUseVisualState({ scrapeMotionValuesFromProps: scrapeMotionValuesFromProps$1 });
// node_modules/framer-motion/dist/es/render/svg/use-svg-visual-state.mjs
var useSVGVisualState = /*@__PURE__*/ makeUseVisualState({ scrapeMotionValuesFromProps });
// node_modules/framer-motion/dist/es/utils/is-shallow-equal.mjs
/**
* Whether two plain objects or arrays hold the same values, by `isEqual`.
* Anything else, like a motion value or a class instance, is only equal
* to itself.
*/
function isShallowEqual(a, b, isEqual = (x, y) => x === y) {
	if (a === b) return true;
	const type = a?.constructor;
	if (!b || type !== b.constructor || type !== Object && type !== Array) return false;
	let numKeys = 0;
	for (const key in b) {
		numKeys++;
		if (!isEqual(a[key], b[key])) return false;
	}
	for (const _ in a) numKeys--;
	return !numKeys;
}
// node_modules/framer-motion/dist/es/motion/utils/symbol.mjs
var motionComponentSymbol = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
// node_modules/framer-motion/dist/es/motion/utils/use-motion-ref.mjs
/**
* Creates a ref function that, when called, hydrates the provided
* external ref and VisualElement.
*/
function useMotionRef(visualState, visualElement, externalRef) {
	/**
	* Store externalRef in a ref to avoid including it in the useCallback
	* dependency array. Including externalRef in dependencies causes issues
	* with libraries like Radix UI that create new callback refs on each render
	* when using asChild - this would cause the callback to be recreated,
	* triggering element remounts and breaking AnimatePresence exit animations.
	*/
	const externalRefContainer = import_react.useRef(externalRef);
	import_react.useInsertionEffect(() => {
		externalRefContainer.current = externalRef;
	});
	const refCleanup = import_react.useRef(null);
	return import_react.useCallback((instance) => {
		if (instance) visualState.onMount?.(instance);
		if (visualElement) instance ? visualElement.mount(instance) : visualElement.unmount();
		const ref = externalRefContainer.current;
		if (typeof ref === "function") {
			if (instance) {
				const cleanup = ref(instance);
				if (typeof cleanup === "function") refCleanup.current = cleanup;
			} else if (refCleanup.current) {
				refCleanup.current();
				refCleanup.current = null;
			} else ref(instance);
		} else if (ref) ref.current = instance;
	}, [visualElement]);
}
// node_modules/framer-motion/dist/es/context/SwitchLayoutGroupContext.mjs
/**
* Internal, exported only for usage in Framer
*/
var SwitchLayoutGroupContext = /* @__PURE__ */ import_react.createContext({});
// node_modules/framer-motion/dist/es/motion/utils/use-visual-element.mjs
function useVisualElement(Component, visualState, props, createVisualElement, ProjectionNodeConstructor, isSVG) {
	const { visualElement: parent, project } = import_react.useContext(MotionContext);
	const lazyContext = import_react.useContext(LazyContext);
	const presenceContext = import_react.useContext(PresenceContext);
	const motionConfig = import_react.useContext(MotionConfigContext);
	const reducedMotionConfig = motionConfig.reducedMotion;
	const skipAnimations = motionConfig.skipAnimations;
	const visualElementRef = import_react.useRef(null);
	/**
	* Track whether the component has been through React's commit phase.
	* Used to detect when LazyMotion features load after the component has mounted.
	*/
	const hasMountedOnce = import_react.useRef(false);
	/**
	* If we haven't preloaded a renderer, check to see if we have one lazy-loaded
	*/
	createVisualElement = createVisualElement || lazyContext.renderer;
	if (!visualElementRef.current && createVisualElement) {
		visualElementRef.current = createVisualElement(Component, {
			visualState,
			parent,
			props,
			presenceContext,
			blockInitialAnimation: presenceContext ? presenceContext.initial === false : false,
			reducedMotionConfig,
			skipAnimations,
			isSVG
		});
		/**
		* If the component has already mounted before features loaded (e.g. via
		* LazyMotion with async feature loading), we need to force the initial
		* animation to run. Otherwise state changes that occurred before features
		* loaded will be lost and the element will snap to its final state.
		*/
		if (hasMountedOnce.current && visualElementRef.current) visualElementRef.current.manuallyAnimateOnMount = true;
	}
	const visualElement = visualElementRef.current;
	/**
	* Load Motion gesture and animation features. These are rendered as renderless
	* components so each feature can optionally make use of React lifecycle methods.
	*/
	const initialLayoutGroupConfig = import_react.useContext(SwitchLayoutGroupContext);
	if (visualElement && ProjectionNodeConstructor && (visualElement.type === "html" || visualElement.type === "svg")) {
		/**
		* Classes built by createProjectionNode set up their node from the
		* component's props, so components only bundle the setup with the
		* layout and drag features. `create` returns early if the
		* VisualElement already has a node it can't replace.
		*/
		project?.();
		ProjectionNodeConstructor.create(visualElement, props, initialLayoutGroupConfig);
	}
	import_react.useInsertionEffect(() => {
		/**
		* Skip the update if the visual element was created with these props.
		* This isn't gated on the layout effect below having run, as a hidden
		* <Activity> runs insertion effects but not layout effects, and
		* props from renders made while hidden must still reach the element.
		*/
		if (visualElement && visualElement.props !== props) visualElement.update(props, presenceContext);
	});
	/**
	* Cache this value as we want to know whether HandoffAppearAnimations
	* was present on initial render - it will be deleted after this.
	*/
	const optimisedAppearId = props[optimizedAppearDataAttribute];
	const wantsHandoff = import_react.useRef(Boolean(optimisedAppearId) && typeof window !== "undefined" && !window.MotionHandoffIsComplete?.(optimisedAppearId) && window.MotionHasOptimisedAnimation?.(optimisedAppearId));
	/**
	* Layout effects re-run when a hidden Suspense/Activity boundary is
	* revealed, but passive effects only re-run if this component re-renders
	* (not the case for memoized elements). Replay animations on every
	* reconnection. Must be declared before the effect that sets hasMountedOnce.
	*/
	useIsomorphicLayoutEffect(() => {
		if (!hasMountedOnce.current || !visualElement) return;
		visualElement.animationState?.animateChanges();
		visualElement.enteringChildren = void 0;
	}, []);
	useIsomorphicLayoutEffect(() => {
		/**
		* Track that this component has mounted. This is used to detect when
		* LazyMotion features load after the component has already committed.
		*/
		hasMountedOnce.current = true;
		if (!visualElement) return;
		window.MotionIsMounted = true;
		visualElement.updateFeatures();
		visualElement.scheduleRenderMicrotask();
		/**
		* Ideally this function would always run in a useEffect.
		*
		* However, if we have optimised appear animations to handoff from,
		* it needs to happen synchronously to ensure there's no flash of
		* incorrect styles in the event of a hydration error.
		*
		* So if we detect a situation where optimised appear animations
		* are running, we use useLayoutEffect to trigger animations.
		*/
		wantsHandoff.current && visualElement.animationState?.animateChanges();
	});
	import_react.useEffect(() => {
		if (!visualElement) return;
		wantsHandoff.current || visualElement.animationState?.animateChanges();
		if (wantsHandoff.current) {
			queueMicrotask(() => {
				window.MotionHandoffMarkAsComplete?.(optimisedAppearId);
			});
			wantsHandoff.current = false;
		}
		/**
		* Now we've finished triggering animations for this element we
		* can wipe the enteringChildren set for the next render.
		*/
		visualElement.enteringChildren = void 0;
	});
	return visualElement;
}
// node_modules/framer-motion/dist/es/motion/index.mjs
/**
* Create a `motion` component.
*
* This function accepts a Component argument, which can be either a string (ie "div"
* for `motion.div`), or an actual React component.
*
* Alongside this is a config option which provides a way of rendering the provided
* component "offline", or outside the React render cycle.
*/
function createMotionComponent(Component, { forwardMotionProps = false, type } = {}, preloadedFeatures, createVisualElement, useFeatures) {
	preloadedFeatures && loadFeatures(preloadedFeatures);
	/**
	* Determine whether to use SVG or HTML rendering based on:
	* 1. Explicit `type` option (highest priority)
	* 2. Auto-detection via `isSVGComponent`
	*/
	const isSVG = type ? type === "svg" : isSVGComponent(Component);
	const useVisualState = isSVG ? useSVGVisualState : useHTMLVisualState;
	function MotionDOMComponent(props, externalRef) {
		/**
		* If we need to measure the element we load this functionality in a
		* separate class component in order to gain access to getSnapshotBeforeUpdate.
		*/
		let MeasureLayout;
		const layoutId = useLayoutId(props);
		/**
		* An element that mounts with the layoutId of one that's already
		* rendered takes over from it with a shared layout animation, so
		* visually it has already entered. Mount it as if initial={false}
		* rather than replaying its entrance.
		*
		* Only when it has an initial: without one there's no entrance to
		* skip, and initial={false} would make its animate values its base
		* values, so removing them later wouldn't return it to its defaults.
		*/
		if (useConstant(() => !!rootProjectionNode.current?.sharedNodes.get(layoutId)?.lead && props.initial)) props = {
			...props,
			initial: false
		};
		const configAndProps = {
			...import_react.useContext(MotionConfigContext),
			...props,
			layoutId
		};
		const { isStatic, isValidProp } = configAndProps;
		const context = useCreateMotionContext(props);
		const visualState = useVisualState(props, isStatic);
		/**
		* A static component renders its motion values' latest values, so
		* it renders again when they change, as memo stops its parent's
		* renders from reaching it.
		*/
		isStatic && useRenderOnChange(props);
		if (!isStatic && typeof window !== "undefined") {
			/**
			* Fetches the features these props need, and returns the
			* component that measures layout until they arrive. It's
			* fixed for the life of the component, so this hook is always
			* or never called.
			*/
			const FetchedMeasureLayout = useFeatures?.(configAndProps, context);
			/**
			* A component keeps the MeasureLayout it first renders.
			* Features are shared by every component on the page, and
			* components that fetch theirs load a MeasureLayout of their
			* own. One given in place of another would mount, and a mount
			* takes no snapshot of the layout before it changes.
			*/
			const measure = import_react.useRef(void 0);
			const layoutProjection = getProjectionFunctionality(configAndProps);
			/**
			* Create a VisualElement for this component. A VisualElement provides a common
			* interface to renderer-specific APIs (ie DOM/Three.js etc) as well as
			* providing a way of rendering to these APIs outside of the React render loop
			* for more performant animations and interactions
			*/
			context.visualElement = useVisualElement(Component, visualState, configAndProps, createVisualElement, layoutProjection.ProjectionNode, isSVG);
			/**
			* Keep measuring for the render that removes a layoutId, so the
			* node can leave its stack.
			*/
			if (layoutProjection.isEnabled || context.visualElement?.projection?.options.layoutId) MeasureLayout = measure.current || (measure.current = FetchedMeasureLayout || layoutProjection.MeasureLayout);
		}
		/**
		* The mount order and hierarchy is specific to ensure our element ref
		* is hydrated by the time features fire their effects.
		*/
		return import_jsx_runtime.jsxs(MotionContext.Provider, {
			value: context,
			children: [MeasureLayout && context.visualElement ? import_jsx_runtime.jsx(MeasureLayout, {
				visualElement: context.visualElement,
				...configAndProps
			}) : null, useRender(Component, props, useMotionRef(visualState, context.visualElement, externalRef), visualState, isStatic, forwardMotionProps, isSVG, isValidProp)]
		});
	}
	MotionDOMComponent.displayName = `motion.${typeof Component === "string" ? Component : `create(${Component.displayName ?? Component.name ?? ""})`}`;
	/**
	* A parent re-rendering with props equal to the last render's (inline
	* objects like style and animate compared a level deeper) skips this
	* component. Presence, variants and config arrive through context,
	* which still re-renders it. Layout and drag measure on every render,
	* so those always render.
	*/
	/**
	* A custom component can read props a parent mutates, so it renders
	* whenever its parent does.
	*/
	const ForwardRefMotionComponent = import_react.forwardRef(MotionDOMComponent);
	const MemoMotionComponent = typeof Component === "string" ? import_react.memo(ForwardRefMotionComponent, arePropsEqual) : ForwardRefMotionComponent;
	MemoMotionComponent[motionComponentSymbol] = Component;
	return MemoMotionComponent;
}
/**
* Values can be in style or, for SVG, passed as attributes. A value set
* while its parent renders renders this after, as React can't render two
* components at once.
*/
function useRenderOnChange(props) {
	const [, render] = import_react.useReducer((n) => n + 1, 0);
	import_react.useEffect(() => {
		const stops = [];
		const onChange = () => queueMicrotask(render);
		const subscribe = (values = {}) => {
			for (const key in values) {
				const value = values[key];
				isMotionValue(value) && stops.push(value.on("change", onChange));
			}
		};
		subscribe(props);
		subscribe(props.style);
		return () => stops.forEach((stop) => stop());
	});
}
var arePropsEqual = (prev, next) => !next.layout && next.layoutId === void 0 && !next.drag && isShallowEqual(prev, next, isShallowEqual);
function useLayoutId({ layoutId }) {
	const layoutGroupId = import_react.useContext(LayoutGroupContext).id;
	return layoutGroupId && layoutId !== void 0 ? layoutGroupId + "-" + layoutId : layoutId;
}
function getProjectionFunctionality(props) {
	const { drag, layout } = getInitializedFeatureDefinitions();
	return {
		...drag,
		...layout,
		isEnabled: drag?.isEnabled(props) || layout?.isEnabled(props)
	};
}
// node_modules/framer-motion/dist/es/render/components/create-proxy.mjs
function createMotionProxy(preloadedFeatures, createVisualElement, useFeatures) {
	if (typeof Proxy === "undefined") return createMotionComponent;
	/**
	* A cache of generated `motion` components, e.g `motion.div`, `motion.input` etc.
	* Rather than generating them anew every render.
	*/
	const componentCache = /* @__PURE__ */ new Map();
	const factory = (Component, options) => {
		return createMotionComponent(Component, options, preloadedFeatures, createVisualElement, useFeatures);
	};
	return new Proxy(factory, { 
	/**
	* Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
	* The prop name is passed through as `key` and we can use that to generate a `motion`
	* DOM component with that name.
	*/
get: (_target, key) => {
		if (key === "create") return factory;
		/**
		* If this element doesn't exist in the component cache, create it and cache.
		*/
		if (!componentCache.has(key)) componentCache.set(key, factory(key));
		return componentCache.get(key);
	} });
}
// node_modules/framer-motion/dist/es/render/components/m/proxy.mjs
var m$1 = /*@__PURE__*/ createMotionProxy();
// node_modules/framer-motion/dist/es/render/dom/create-visual-element.mjs
var createDomVisualElement = (Component, options) => {
	return options.isSVG ?? isSVGComponent(Component) ? new SVGVisualElement(options) : new HTMLVisualElement(options, { allowProjection: Component !== import_react.Fragment });
};
// node_modules/framer-motion/dist/es/motion/features/animation/index.mjs
var AnimationFeature = class extends Feature {
	/**
	* We dynamically generate the AnimationState manager as it contains a reference
	* to the underlying animation library. We only want to load that if we load this,
	* so people can optionally code split it out using the `m` component.
	*/
	constructor(node) {
		super(node);
		node.animationState || (node.animationState = createAnimationState(node));
	}
	updateAnimationControlsSubscription() {
		const { animate } = this.node.getProps();
		if (isAnimationControls(animate)) this.unmountControls = animate.subscribe(this.node);
	}
	/**
	* Subscribe any provided AnimationControls to the component's VisualElement
	*/
	mount() {
		this.updateAnimationControlsSubscription();
	}
	update() {
		if (this.node.getProps().animate !== this.node.prevProps?.animate) this.updateAnimationControlsSubscription();
	}
	unmount() {
		this.node.animationState.reset();
		this.unmountControls?.();
	}
};
// node_modules/framer-motion/dist/es/motion/features/animations.mjs
var animations = {
	animation: { Feature: AnimationFeature },
	exit: { Feature: ExitAnimationFeature }
};
// node_modules/framer-motion/dist/es/gestures/hover.mjs
/**
* Toggle `while{gesture}` and fire `on{gesture}{lifecycle}`, e.g.
* `onHoverStart` or, with an empty lifecycle, `onTap`. A repeat fires the
* callback but leaves `while{gesture}` active.
*/
function handleGestureEvent(node, event, gesture, lifecycle, isRepeat) {
	const { props } = node;
	const whileKey = "while" + gesture;
	if (!isRepeat && node.animationState && props[whileKey]) node.animationState.setActive(whileKey, lifecycle === "Start");
	const callback = props["on" + gesture + lifecycle];
	if (callback) frame.postRender(() => callback(event, extractEventInfo(event)));
}
var HoverGesture = class extends Feature {
	mount() {
		const { current } = this.node;
		if (!current) return;
		this.unmount = hover(current, (_element, startEvent) => {
			handleGestureEvent(this.node, startEvent, "Hover", "Start");
			return (endEvent) => handleGestureEvent(this.node, endEvent, "Hover", "End");
		});
	}
	unmount() {}
};
// node_modules/framer-motion/dist/es/gestures/focus.mjs
var FocusGesture = class extends Feature {
	onFocus() {
		let isFocusVisible = false;
		/**
		* If this element doesn't match focus-visible then don't
		* apply whileHover. But, if matches throws that focus-visible
		* is not a valid selector then in that browser outline styles will be applied
		* to the element by default and we want to match that behaviour with whileFocus.
		*/
		try {
			isFocusVisible = this.node.current.matches(":focus-visible");
		} catch (e) {
			isFocusVisible = true;
		}
		if (!isFocusVisible || !this.node.animationState) return;
		this.node.animationState.setActive("whileFocus", true);
		this.isActive = true;
	}
	onBlur() {
		if (!this.isActive || !this.node.animationState) return;
		this.node.animationState.setActive("whileFocus", false);
		this.isActive = false;
	}
	mount() {
		this.unmount = pipe(addDomEvent(this.node.current, "focus", () => this.onFocus()), addDomEvent(this.node.current, "blur", () => this.onBlur()));
	}
	unmount() {}
};
// node_modules/framer-motion/dist/es/gestures/press.mjs
function handlePressEvent(node, event, lifecycle, isRepeat) {
	if (node.current instanceof HTMLButtonElement && node.current.disabled) return;
	handleGestureEvent(node, event, "Tap", lifecycle, isRepeat);
}
var PressGesture = class extends Feature {
	constructor() {
		super(...arguments);
		/**
		* press() reads its options on each press, so this object is kept
		* and updated in place when props change.
		*/
		this.options = {};
	}
	mount() {
		const { current } = this.node;
		if (!current) return;
		this.update();
		this.unmount = press(current, (_element, startEvent) => {
			handlePressEvent(this.node, startEvent, "Start");
			return {
				onComplete: (endEvent, { success }) => handlePressEvent(this.node, endEvent, success ? "" : "Cancel"),
				onRepeat: () => handlePressEvent(this.node, startEvent, "", true)
			};
		}, this.options);
	}
	update() {
		const { options, node } = this;
		const { globalTapTarget, propagate, tap } = node.props;
		for (const key in options) delete options[key];
		Object.assign(options, tap, {
			useGlobalTarget: globalTapTarget,
			stopPropagation: propagate?.tap === false
		});
	}
	unmount() {}
};
// node_modules/framer-motion/dist/es/motion/features/viewport/observers.mjs
/**
* Elements observed with the same root and settings share one
* IntersectionObserver, so many in-view elements don't each make their own.
* Observers are stored per root, under their serialised settings.
*/
var observers = /* @__PURE__ */ new WeakMap();
function getObserver({ root, ...options }) {
	const lookupRoot = root || document;
	let rootObservers = observers.get(lookupRoot);
	if (!rootObservers) observers.set(lookupRoot, rootObservers = {});
	const key = JSON.stringify(options);
	if (!rootObservers[key]) {
		const handlers = /* @__PURE__ */ new WeakMap();
		rootObservers[key] = {
			handlers,
			observer: new IntersectionObserver((entries) => {
				for (let i = 0; i < entries.length; i++) {
					const entry = entries[i];
					const handler = handlers.get(entry.target);
					typeof handler === "function" ? handler(entry) : handler?.forEach((h) => h(entry));
				}
			}, {
				root,
				...options
			})
		};
	}
	return rootObservers[key];
}
function observe({ observer, handlers }, element, handler) {
	const current = handlers.get(element);
	if (current) {
		/**
		* Observe the element again, so this handler is told whether it's
		* in view. Handlers already watching it ignore the unchanged entry.
		*/
		observer.unobserve(element);
		typeof current === "function" ? handlers.set(element, /* @__PURE__ */ new Set([current, handler])) : current.add(handler);
	} else handlers.set(element, handler);
	observer.observe(element);
}
function unobserve({ observer, handlers }, element, handler) {
	const current = handlers.get(element);
	if (!current) return;
	/**
	* A handler that's no longer the element's, as after the element was
	* observed again, leaves it alone.
	*/
	if (typeof current === "function") {
		if (current !== handler) return;
	} else if (!current.delete(handler) || current.size) return;
	handlers.delete(element);
	observer.unobserve(element);
}
function observeIntersection(element, options, handler) {
	const shared = getObserver(options);
	observe(shared, element, handler);
	return () => unobserve(shared, element, handler);
}
// node_modules/framer-motion/dist/es/motion/features/viewport/index.mjs
var thresholdNames = {
	some: 0,
	all: 1
};
var InViewFeature = class extends Feature {
	startObserver() {
		this.stopObserver?.();
		const { viewport = {} } = this.node.getProps();
		const { root, margin: rootMargin, amount = "some", once } = viewport;
		if (once && this.hasEnteredView) return;
		const options = {
			root: root ? root.current : void 0,
			rootMargin,
			threshold: typeof amount === "number" ? amount : thresholdNames[amount]
		};
		const onIntersectionUpdate = (entry) => {
			const { isIntersecting } = entry;
			/**
			* If there's been no change in the viewport state, early return.
			*/
			if (!this.isInView === !isIntersecting) return;
			this.isInView = isIntersecting;
			/**
			* Handle hasEnteredView. If this is only meant to run once, and
			* element isn't visible, early return. Otherwise set hasEnteredView to true.
			*/
			if (once && !isIntersecting && this.hasEnteredView) return;
			else if (isIntersecting) {
				this.hasEnteredView = true;
				/**
				* Once it has entered, a once element has nothing more to
				* hear, so stop observing it.
				*/
				once && this.stopObserver?.();
			}
			this.node.animationState?.setActive("whileInView", isIntersecting);
			/**
			* Use the latest committed props rather than the ones in scope
			* when this observer is created
			*/
			const { onViewportEnter, onViewportLeave } = this.node.getProps();
			(isIntersecting ? onViewportEnter : onViewportLeave)?.(entry);
		};
		this.stopObserver = observeIntersection(this.node.current, options, onIntersectionUpdate);
	}
	mount() {
		this.startObserver();
	}
	update() {
		if (typeof IntersectionObserver === "undefined") return;
		const { props, prevProps } = this.node;
		if ([
			"amount",
			"margin",
			"root"
		].some(hasViewportOptionChanged(props, prevProps))) this.startObserver();
	}
	unmount() {
		this.stopObserver?.();
		this.hasEnteredView = false;
		this.isInView = false;
	}
};
function hasViewportOptionChanged({ viewport = {} }, { viewport: prevViewport = {} } = {}) {
	return (name) => viewport[name] !== prevViewport[name];
}
// node_modules/framer-motion/dist/es/render/dom/features-animation.mjs
/**
* @public
*/
var domAnimation = /* @__PURE__ */ Object.assign({ renderer: createDomVisualElement }, animations, {
	inView: { Feature: InViewFeature },
	tap: { Feature: PressGesture },
	focus: { Feature: FocusGesture },
	hover: { Feature: HoverGesture }
});
// node_modules/framer-motion/dist/es/render/dom/scroll/info.mjs
/**
* A time in milliseconds, beyond which we consider the scroll velocity to be 0.
*/
var maxElapsed = 50;
var createAxisInfo = () => ({
	current: 0,
	offset: [],
	progress: 0,
	scrollLength: 0,
	targetOffset: 0,
	targetLength: 0,
	containerLength: 0,
	velocity: 0
});
var createScrollInfo = () => ({
	time: 0,
	x: createAxisInfo(),
	y: createAxisInfo()
});
/**
* Also iterated with for...in as the list of axes.
*/
var axisKeys = {
	x: {
		length: "Width",
		position: "Left"
	},
	y: {
		length: "Height",
		position: "Top"
	}
};
var styles = /* @__PURE__ */ new WeakMap();
/**
* Whether an axis scrolls from its end, which browsers report as a scroll
* position running from 0 to -scrollLength (#3340). This is read from style
* rather than the sign of the scroll position, as elastic overscroll pushes
* the position past 0 in either kind of axis (#3791).
*/
function isReversed(element, axisName) {
	/**
	* The viewport takes its writing mode and direction from <body>, which
	* not every browser reflects in the root element's computed style. It
	* doesn't adopt the root element's flex layout.
	*/
	const isRoot = element === document.scrollingElement;
	const source = isRoot && document.body || element;
	let style = styles.get(source);
	if (!style) styles.set(source, style = getComputedStyle(source));
	const { writingMode, flexDirection } = style;
	const isInline = axisName === "x" !== /^[vs]/.test(writingMode);
	return (isInline ? style.direction === "rtl" !== (writingMode === "sideways-lr") : writingMode.endsWith("rl")) !== 
	/**
	* A reversed flex axis flips this. The main axis is the inline axis
	* unless flex-direction is a column.
	*/
	(!isRoot && style.display.includes("flex") && (isInline !== (flexDirection[0] === "c") ? flexDirection : style.flexWrap).endsWith("reverse"));
}
function updateAxisInfo(element, axisName, info, time) {
	const axis = info[axisName];
	const { length, position } = axisKeys[axisName];
	const prev = axis.current;
	const prevTime = info.time;
	const scrollPosition = element[`scroll${position}`];
	axis.current = isReversed(element, axisName) ? -scrollPosition || 0 : scrollPosition;
	axis.containerLength = element[`client${length}`];
	axis.targetLength = element[`scroll${length}`];
	axis.scrollLength = axis.targetLength - axis.containerLength;
	axis.offset.length = 0;
	axis.offset[0] = 0;
	axis.offset[1] = axis.scrollLength;
	axis.progress = clamp(0, 1, /* @__PURE__ */ progress(0, axis.scrollLength, axis.current));
	const elapsed = time - prevTime;
	axis.velocity = elapsed > maxElapsed ? 0 : /* @__PURE__ */ velocityPerSecond(axis.current - prev, elapsed);
}
/**
* Measures a scroll container. Runs once per container per frame; every
* handler on that container derives its info from the result.
*/
function updateScrollInfo(element, info, time) {
	for (const axis in axisKeys) updateAxisInfo(element, axis, info, time);
	info.time = time;
}
// node_modules/framer-motion/dist/es/render/dom/scroll/offsets/edge.mjs
var namedEdges = {
	start: 0,
	center: .5,
	end: 1
};
function resolveEdge(edge, length, inset = 0) {
	let delta = 0;
	/**
	* If we have this edge defined as a preset, replace the definition
	* with the numerical value.
	*/
	if (edge in namedEdges) edge = namedEdges[edge];
	/**
	* Handle unit values
	*/
	if (typeof edge === "string") {
		const asNumber = parseFloat(edge);
		if (edge.endsWith("px")) delta = asNumber;
		else if (edge.endsWith("%")) edge = asNumber / 100;
		else if (edge.endsWith("vw")) delta = asNumber / 100 * document.documentElement.clientWidth;
		else if (edge.endsWith("vh")) delta = asNumber / 100 * document.documentElement.clientHeight;
		else edge = asNumber;
	}
	/**
	* If the edge is defined as a number, handle as a progress value.
	*/
	if (typeof edge === "number") delta = length * edge;
	return inset + delta;
}
// node_modules/framer-motion/dist/es/render/dom/scroll/offsets/offset.mjs
var defaultOffset = [0, 0];
function resolveOffset(offset, containerLength, targetLength, targetInset) {
	let offsetDefinition = Array.isArray(offset) ? offset : defaultOffset;
	let targetPoint = 0;
	let containerPoint = 0;
	if (typeof offset === "number")
 /**
	* If we're provided offset: [0, 0.5, 1] then each number x should become
	* [x, x], so we default to the behaviour of mapping 0 => 0 of both target
	* and container etc.
	*/
	offsetDefinition = [offset, offset];
	else if (typeof offset === "string") {
		offset = offset.trim();
		if (offset.includes(" ")) offsetDefinition = offset.split(" ");
		else
 /**
		* If we're provided a definition like "100px" then we want to apply
		* that only to the top of the target point, leaving the container at 0.
		* Whereas a named offset like "end" should be applied to both.
		*/
		offsetDefinition = [offset, namedEdges[offset] ? offset : `0`];
	}
	targetPoint = resolveEdge(offsetDefinition[0], targetLength, targetInset);
	containerPoint = resolveEdge(offsetDefinition[1], containerLength);
	return targetPoint - containerPoint;
}
// node_modules/framer-motion/dist/es/render/dom/scroll/offsets/presets.mjs
var ScrollOffset = { All: [[0, 0], [1, 1]] };
// node_modules/framer-motion/dist/es/render/dom/scroll/offsets/index.mjs
/**
* Resolved offsets map to evenly spaced progress values, so progress is
* derived from the segment index rather than building an interpolator.
*/
function offsetsToProgress(offsets, v) {
	const n = offsets.length - 1;
	if (n < 1) return 0;
	const reverse = offsets[0] > offsets[n];
	const at = (i) => offsets[reverse ? n - i : i];
	/**
	* Matches interpolate(), which checks for a zero-length first range
	* before reversing descending offsets.
	*/
	if (offsets[0] === offsets[1] && v < at(0)) return reverse ? 1 : 0;
	let i = 0;
	while (i < n - 1 && v >= at(i + 1)) i++;
	const p = (i + /* @__PURE__ */ progress(at(i), at(i + 1), v)) / n;
	return reverse ? 1 - p : p;
}
/**
* Resolves offsets on both axes, as useScroll reports the target's progress
* on each (#2546). `axis` only picks which progress scroll() reports.
*/
function resolveOffsets(info, { offset: offsetDefinition = ScrollOffset.All }) {
	for (const axis in axisKeys) {
		const axisInfo = info[axis];
		/**
		* Reset the length of the resolved offset array rather than creating a new one.
		*/
		axisInfo.offset.length = 0;
		/**
		* Populate the offset array by resolving the user's offset definition into
		* a list of pixel scroll offsets.
		*/
		for (let i = 0; i < offsetDefinition.length; i++) axisInfo.offset[i] = resolveOffset(offsetDefinition[i], axisInfo.containerLength, axisInfo.targetLength, axisInfo.targetOffset);
		axisInfo.progress = clamp(0, 1, offsetsToProgress(axisInfo.offset, axisInfo.current));
	}
}
// node_modules/framer-motion/dist/es/render/dom/scroll/offsets/inset.mjs
function calcInset(element, container) {
	const inset = {
		x: 0,
		y: 0
	};
	let current = element;
	while (current && current !== container) if (isHTMLElement(current)) {
		inset.x += current.offsetLeft;
		inset.y += current.offsetTop;
		current = current.offsetParent;
	} else if (current.tagName === "svg") {
		/**
		* This isn't an ideal approach to measuring the offset of <svg /> tags.
		* It would be preferable, given they behave like HTMLElements in most ways
		* to use offsetLeft/Top. But these don't exist on <svg />. Likewise we
		* can't use .getBBox() like most SVG elements as these provide the offset
		* relative to the SVG itself, which for <svg /> is usually 0x0.
		*/
		const svgBoundingBox = current.getBoundingClientRect();
		current = current.parentElement;
		const parentBoundingBox = current.getBoundingClientRect();
		inset.x += svgBoundingBox.left - parentBoundingBox.left;
		inset.y += svgBoundingBox.top - parentBoundingBox.top;
	} else if (current instanceof SVGGraphicsElement) {
		const { x, y } = current.getBBox();
		inset.x += x;
		inset.y += y;
		let svg = null;
		let parent = current.parentNode;
		while (!svg) {
			if (parent.tagName === "svg") svg = parent;
			parent = current.parentNode;
		}
		current = svg;
	} else break;
	return inset;
}
// node_modules/framer-motion/dist/es/render/dom/scroll/on-scroll-handler.mjs
function getTargetSize(target) {
	return "getBBox" in target && target.tagName !== "svg" ? target.getBBox() : {
		width: target.clientWidth,
		height: target.clientHeight
	};
}
function createOnScrollHandler(container, onScroll, info, options = {}) {
	const { target } = options;
	/**
	* Handlers without a target or offset are notified with the container's
	* shared info object, so they measure nothing themselves.
	*/
	const needsOwnInfo = target || options.offset;
	return {
		measure: (containerInfo) => {
			if (!needsOwnInfo) return;
			info.time = containerInfo.time;
			for (const key in axisKeys) {
				const axis = key;
				const { offset } = info[axis];
				Object.assign(info[axis], containerInfo[axis]);
				info[axis].offset = offset;
			}
			if (target && target !== container) {
				const inset = calcInset(target, container);
				const size = getTargetSize(target);
				info.x.targetOffset = inset.x;
				info.y.targetOffset = inset.y;
				info.x.targetLength = size.width;
				info.y.targetLength = size.height;
			}
			resolveOffsets(info, options);
		},
		notify: (containerInfo) => onScroll(needsOwnInfo ? info : containerInfo)
	};
}
// node_modules/framer-motion/dist/es/render/dom/scroll/track.mjs
var scrollListeners = /* @__PURE__ */ new WeakMap();
var resizeListeners = /* @__PURE__ */ new WeakMap();
var onScrollHandlers = /* @__PURE__ */ new WeakMap();
/**
* Each container's frame read of its scroll size, with how many of its
* subscribers asked for it, so it stops when the last of them does.
*/
var dimensionCheckProcesses = /* @__PURE__ */ new WeakMap();
var getEventTarget = (element) => element === document.scrollingElement ? window : element;
function scrollInfo(onScroll, { container = document.scrollingElement, trackContentSize = false, ...options } = {}) {
	if (!container) return noop;
	let containerHandlers = onScrollHandlers.get(container);
	/**
	* Get the onScroll handlers for this container.
	* If one isn't found, create a new one.
	*/
	if (!containerHandlers) {
		containerHandlers = /* @__PURE__ */ new Set();
		onScrollHandlers.set(container, containerHandlers);
	}
	const containerHandler = createOnScrollHandler(container, onScroll, createScrollInfo(), options);
	containerHandlers.add(containerHandler);
	/**
	* Check if there's a scroll event listener for this container.
	* If not, create one.
	*/
	if (!scrollListeners.has(container)) {
		const containerInfo = createScrollInfo();
		const measureAll = () => {
			updateScrollInfo(container, containerInfo, frameData.timestamp);
			for (const handler of containerHandlers) handler.measure(containerInfo);
			frame.preUpdate(notifyAll);
		};
		const notifyAll = () => {
			for (const handler of containerHandlers) handler.notify(containerInfo);
		};
		const listener = () => frame.read(measureAll);
		scrollListeners.set(container, listener);
		const target = getEventTarget(container);
		window.addEventListener("resize", listener);
		if (container !== document.documentElement) resizeListeners.set(container, resize(container, listener));
		target.addEventListener("scroll", listener);
		listener();
	}
	/**
	* Enable content size tracking if requested and not already enabled.
	*/
	const dimensionCheck = trackContentSize && dimensionCheckProcesses.get(container);
	if (dimensionCheck) dimensionCheck[1]++;
	if (trackContentSize && !dimensionCheck) {
		const listener = scrollListeners.get(container);
		const size = {
			width: container.scrollWidth,
			height: container.scrollHeight
		};
		const checkScrollDimensions = () => {
			const newWidth = container.scrollWidth;
			const newHeight = container.scrollHeight;
			if (size.width !== newWidth || size.height !== newHeight) {
				listener();
				size.width = newWidth;
				size.height = newHeight;
			}
		};
		dimensionCheckProcesses.set(container, [frame.read(checkScrollDimensions, true), 1]);
	}
	const listener = scrollListeners.get(container);
	frame.read(listener, false, true);
	return () => {
		cancelFrame(listener);
		/**
		* Check if we even have any handlers for this container.
		*/
		const currentHandlers = onScrollHandlers.get(container);
		if (!currentHandlers) return;
		currentHandlers.delete(containerHandler);
		/**
		* The last subscriber tracking content size stops the frame read,
		* even while others still listen to scroll.
		*/
		const check = trackContentSize && dimensionCheckProcesses.get(container);
		if (check && !--check[1]) {
			cancelFrame(check[0]);
			dimensionCheckProcesses.delete(container);
		}
		if (currentHandlers.size) return;
		/**
		* If no more handlers, remove the scroll listener too. The handler
		* set goes with it, as a measure still queued from this listener
		* would otherwise notify handlers added by a later scrollInfo call.
		*/
		onScrollHandlers.delete(container);
		const scrollListener = scrollListeners.get(container);
		scrollListeners.delete(container);
		if (scrollListener) {
			getEventTarget(container).removeEventListener("scroll", scrollListener);
			resizeListeners.get(container)?.();
			window.removeEventListener("resize", scrollListener);
		}
	};
}
// node_modules/framer-motion/dist/es/render/dom/scroll/utils/can-use-native-timeline.mjs
function canUseNativeTimeline(target) {
	if (typeof window === "undefined") return false;
	return target ? supportsViewTimeline() : supportsScrollTimeline();
}
// node_modules/framer-motion/dist/es/render/dom/scroll/utils/get-timeline.mjs
var timelineCache = /* @__PURE__ */ new Map();
/**
* Native timelines are only attached to WAAPI animations. Offsets are
* applied to each animation as a range, so a timeline is shared by every
* offset.
*/
function getTimeline({ container, target, axis }) {
	let containerCache = timelineCache.get(container);
	if (!containerCache) {
		containerCache = /* @__PURE__ */ new Map();
		timelineCache.set(container, containerCache);
	}
	const targetKey = target ?? "self";
	let targetCache = containerCache.get(targetKey);
	if (!targetCache) {
		targetCache = {};
		containerCache.set(targetKey, targetCache);
	}
	return targetCache[axis] || (targetCache[axis] = target ? new ViewTimeline({
		subject: target,
		axis
	}) : new ScrollTimeline({
		source: container,
		axis
	}));
}
// node_modules/framer-motion/dist/es/render/dom/scroll/utils/offset-to-range.mjs
/**
* Resolved offsets are linear in the target and container lengths, so
* probing them gives [target progress, container progress, pixels].
* vw/vh can resolve to 0px, so they're rejected up front.
*/
var toIntersection = (o) => {
	if (/v/u.test(o)) return [];
	const px = resolveOffset(o, 0, 0, 0);
	return [
		resolveOffset(o, 0, 1, 0) - px,
		px - resolveOffset(o, 1, 0, 0),
		px
	];
};
var toRange = ([t, c, px]) => !px && (c === 0 || c === 1) && `${c ? "entry" : "exit"}-crossing ${t * 100}%`;
/**
* Maps an offset to an equivalent ViewTimeline range. Returns undefined when
* there isn't one, which signals the caller to fall back to JS-based scroll
* tracking.
*/
function offsetToViewTimelineRange(offset = ScrollOffset.All) {
	if (offset.length !== 2) return;
	const [start, end] = offset.map(toIntersection);
	const points = [toRange(start), toRange(end)];
	const a = end[0] - start[0];
	const b = start[1] - end[1];
	if (points[0] && points[1] && (a || b)) return {
		points,
		a,
		b,
		cover: !start[0] && a === 1 && b === 1
	};
}
// node_modules/framer-motion/dist/es/render/dom/scroll/attach-animation.mjs
function attachToAnimation(animation, options) {
	const { target, container, axis } = options;
	const range = target && offsetToViewTimelineRange(options.offset);
	/**
	* Use native timeline when:
	* - No target and no offset: ScrollTimeline
	* - Target with mappable offset: ViewTimeline with named range
	* - Otherwise: fall back to JS observe. A ScrollTimeline has no offset,
	*   so page offsets are applied by the JS timeline.
	*/
	const native = canUseNativeTimeline(target) && (target ? !!range : !options.offset);
	const animations = /* @__PURE__ */ new Map();
	const observed = /* @__PURE__ */ new Set();
	let stopObserving;
	let reverse = false;
	/**
	* When an offset's second point comes first, its range is swapped and
	* the animation played backwards. The range is set after the direction,
	* as that's what realigns a running animation with its timeline. Chrome
	* skips that realignment when the range changes in the frame the
	* animation starts, leaving it offset for good, so it's replayed too.
	*/
	const apply = (direction, waapi) => {
		const [start, end] = range.points;
		waapi.effect.updateTiming({ direction: reverse ? direction === "normal" ? "reverse" : "alternate-reverse" : direction });
		Object.assign(waapi, {
			rangeStart: reverse ? end : start,
			rangeEnd: reverse ? start : end
		});
		waapi.play();
	};
	const stops = [animation.attachTimeline({
		/**
		* Read only by WAAPI animations, so values driven from JS don't
		* create a native timeline they won't use.
		*/
		get timeline() {
			return native ? getTimeline(options) : void 0;
		},
		onAttach: range && ((waapi) => {
			const direction = waapi.effect.getTiming().direction;
			animations.set(waapi, direction);
			apply(direction, waapi);
		}),
		/**
		* Values driven from JS all track the offset with scrollInfo,
		* which measures once per frame for all of them.
		*/
		observe: (valueAnimation) => {
			valueAnimation.pause();
			observed.add(valueAnimation);
			stopObserving || (stopObserving = scrollInfo((info) => {
				observed.forEach((observedAnimation) => {
					observedAnimation.time = observedAnimation.iterationDuration * info[axis].progress;
				});
			}, options));
			return () => observed.delete(valueAnimation);
		}
	})];
	if (native && range) {
		const { a, b } = range;
		const length = axis === "y" ? "clientHeight" : "clientWidth";
		/**
		* Offsets like All only run forwards when the target is longer than
		* the container, so their direction is remeasured on resize.
		*/
		const update = () => {
			if (reverse !== (reverse = a * target[length] + b * container[length] < 0)) animations.forEach(apply);
		};
		update();
		if (a * b < 0) stops.push(resize(update), resize([target, container], update));
	}
	return () => {
		stops.forEach((stop) => stop());
		stopObserving?.();
	};
}
// node_modules/framer-motion/dist/es/render/dom/scroll/index.mjs
function scroll(onScroll, { axis = "y", source, container = document.scrollingElement, ...options } = {}) {
	if (!container) return noop;
	const optionsWithDefaults = {
		axis,
		container: source || container,
		...options
	};
	if (typeof onScroll === "function") {
		const callback = bindToScope(onScroll);
		return addToScope(scrollInfo((info) => callback(info[axis].progress, info), optionsWithDefaults));
	}
	return addToScope(attachToAnimation(onScroll, optionsWithDefaults));
}
// node_modules/framer-motion/dist/es/value/use-scroll.mjs
var createScrollMotionValues = () => ({
	scrollX: motionValue(0),
	scrollY: motionValue(0),
	scrollXProgress: motionValue(0),
	scrollYProgress: motionValue(0),
	/**
	* The maximum scroll offset of each axis, so the distance from the end
	* of the container is `scrollYLength.get() - scrollY.get()`.
	*/
	scrollXLength: motionValue(0),
	scrollYLength: motionValue(0)
});
var isRefPending = (ref) => {
	if (!ref) return false;
	return !ref.current;
};
function makeAccelerateConfig(axis, options, container, target) {
	return {
		bind: bindAccelerate,
		factory: (animation) => {
			let cleanup;
			const start = () => {
				if (isRefPending(container) || isRefPending(target)) {
					microtask.read(start);
					return;
				}
				cleanup = scroll(animation, {
					...options,
					axis,
					container: container?.current || void 0,
					target: target?.current || void 0
				});
			};
			microtask.read(start);
			return () => {
				cancelMicrotask(start);
				cleanup?.();
			};
		},
		times: [0, 1],
		keyframes: [0, 1],
		ease: (v) => v,
		duration: 1
	};
}
function canAccelerateScroll(target, offset) {
	if (typeof window === "undefined") return false;
	return target ? supportsViewTimeline() && !!offsetToViewTimelineRange(offset) : supportsScrollTimeline() && !offset;
}
function useScroll({ container, target, ...options } = {}) {
	const values = useConstant(createScrollMotionValues);
	if (canAccelerateScroll(target, options.offset)) {
		values.scrollXProgress.accelerate = makeAccelerateConfig("x", options, container, target);
		values.scrollYProgress.accelerate = makeAccelerateConfig("y", options, container, target);
	}
	const scrollAnimation = import_react.useRef(null);
	const needsStart = import_react.useRef(false);
	const start = import_react.useCallback(() => {
		scrollAnimation.current = scroll((_progress, { x, y }) => {
			values.scrollX.set(x.current);
			values.scrollXProgress.set(x.progress);
			values.scrollXLength.set(x.scrollLength);
			values.scrollY.set(y.current);
			values.scrollYProgress.set(y.progress);
			values.scrollYLength.set(y.scrollLength);
		}, {
			...options,
			container: container?.current || void 0,
			target: target?.current || void 0
		});
		return () => {
			scrollAnimation.current?.();
		};
	}, [
		container,
		target,
		JSON.stringify(options.offset)
	]);
	useIsomorphicLayoutEffect(() => {
		needsStart.current = false;
		if (isRefPending(container) || isRefPending(target)) {
			needsStart.current = true;
			return;
		} else return start();
	}, [start]);
	import_react.useEffect(() => {
		if (!needsStart.current) return;
		let cleanup;
		const tryStart = () => {
			const containerPending = isRefPending(container);
			const targetPending = isRefPending(target);
			if (!containerPending && !targetPending) cleanup = start();
		};
		microtask.read(tryStart);
		return () => {
			cancelMicrotask(tryStart);
			cleanup?.();
		};
	}, [start]);
	return values;
}
// node_modules/framer-motion/dist/es/value/use-motion-value.mjs
/**
* Creates a `MotionValue` to track the state and velocity of a value.
*
* Usually, these are created automatically. For advanced use-cases, like use with `useTransform`, you can create `MotionValue`s externally and pass them into the animated component via the `style` prop.
*
* ```jsx
* export const MyComponent = () => {
*   const scale = useMotionValue(1)
*
*   return <motion.div style={{ scale }} />
* }
* ```
*
* @param initial - The initial state.
*
* @public
*/
function useMotionValue(initial) {
	const value = useConstant(() => motionValue(initial));
	/**
	* If this motion value is being used in static mode, like on
	* the Framer canvas, force components to rerender when the motion
	* value is updated.
	*/
	const { isStatic } = import_react.useContext(MotionConfigContext);
	if (isStatic) {
		const [, setLatest] = import_react.useState(initial);
		import_react.useEffect(() => value.on("change", setLatest), []);
	}
	return value;
}
// node_modules/framer-motion/dist/es/value/use-combine-values.mjs
function useCombineMotionValues(values, combineValues) {
	/**
	* Initialise the returned motion value. This remains the same between renders.
	*/
	const value = useMotionValue(combineValues());
	/**
	* Create a function that will update the template motion value with the latest values.
	* This is pre-bound so whenever a motion value updates it can schedule its
	* execution in Framesync. If it's already been scheduled it won't be fired twice
	* in a single frame.
	*/
	const updateValue = () => value.set(combineValues());
	/**
	* Synchronously update the motion value with the latest values during the render.
	* This ensures that within a React render, the styles applied to the DOM are up-to-date.
	*/
	updateValue();
	/**
	* Subscribe to all motion values found within the template. Whenever any of them change,
	* schedule an update.
	*/
	useIsomorphicLayoutEffect(() => {
		const scheduleUpdate = () => frame.preRender(updateValue, false, true);
		const subscriptions = values.map((v) => v.on("change", scheduleUpdate));
		/**
		* Catch up on changes made while unsubscribed. A source can change
		* between render and this subscription (e.g. in a child's layout
		* effect), and Strict Mode or <Activity> can re-run this effect
		* without a render after the cleanup cancelled a scheduled update.
		*/
		updateValue();
		return () => {
			subscriptions.forEach((unsubscribe) => unsubscribe());
			cancelFrame(updateValue);
		};
	});
	return value;
}
// node_modules/framer-motion/dist/es/value/use-computed.mjs
function useComputed(compute) {
	/**
	* Open session of collectMotionValues. Any MotionValue that calls get()
	* will be saved into this array.
	*/
	collectMotionValues.current = [];
	compute();
	const value = useCombineMotionValues(collectMotionValues.current, compute);
	/**
	* Synchronously close session of collectMotionValues.
	*/
	collectMotionValues.current = void 0;
	return value;
}
// node_modules/framer-motion/dist/es/value/use-follow-value.mjs
function useFollow(source, options, attach) {
	const { isStatic } = import_react.useContext(MotionConfigContext);
	const getFromSource = () => isMotionValue(source) ? source.get() : source;
	if (isStatic) return useComputed(getFromSource);
	const value = useMotionValue(getFromSource());
	import_react.useInsertionEffect(() => {
		return attach(value, source, options);
	}, [value, JSON.stringify(options)]);
	return value;
}
// node_modules/framer-motion/dist/es/value/use-spring.mjs
function useSpring(source, options = {}) {
	return useFollow(source, options, attachSpring);
}
// node_modules/framer-motion/dist/es/value/use-transform.mjs
function useTransform(input, inputRangeOrTransformer, outputRangeOrMap, options) {
	if (typeof input === "function") return useComputed(input);
	if (outputRangeOrMap !== void 0 && !Array.isArray(outputRangeOrMap) && typeof inputRangeOrTransformer !== "function") return useMapTransform(input, inputRangeOrTransformer, outputRangeOrMap, options);
	const transformer = typeof inputRangeOrTransformer === "function" ? inputRangeOrTransformer : transform(inputRangeOrTransformer, outputRangeOrMap, options);
	const result = Array.isArray(input) ? useListTransform(input, transformer) : useListTransform([input], ([latest]) => transformer(latest));
	const inputAccelerate = !Array.isArray(input) ? input.accelerate : void 0;
	if (inputAccelerate && !inputAccelerate.isTransformed && typeof inputRangeOrTransformer !== "function" && Array.isArray(outputRangeOrMap) && options?.clamp !== false && !options?.mixer) {
		const ease = options?.ease;
		/**
		* WAAPI fills missing 0 and 1 offsets with the underlying value, so
		* hold the end values to match the clamped transform.
		*/
		result.accelerate = {
			...inputAccelerate,
			times: [
				0,
				...inputRangeOrTransformer,
				1
			],
			keyframes: [
				outputRangeOrMap[0],
				...outputRangeOrMap,
				outputRangeOrMap[outputRangeOrMap.length - 1]
			],
			isTransformed: true,
			...ease ? { ease: Array.isArray(ease) ? [ease[0], ...ease] : ease } : {}
		};
	}
	return result;
}
function useListTransform(values, transformer) {
	const latest = useConstant(() => []);
	return useCombineMotionValues(values, () => {
		latest.length = 0;
		const numValues = values.length;
		for (let i = 0; i < numValues; i++) latest[i] = values[i].get();
		return transformer(latest);
	});
}
function useMapTransform(inputValue, inputRange, outputMap, options) {
	/**
	* Capture keys once to ensure hooks are called in consistent order.
	*/
	const keys = useConstant(() => Object.keys(outputMap));
	const output = useConstant(() => ({}));
	for (const key of keys) output[key] = useTransform(inputValue, inputRange, outputMap[key], options);
	return output;
}
// node_modules/motion/dist/es/react.mjs
var import_server_node = require_server_node();
var m = m$1;
// src/land.json
var land_default = /*#__PURE__*/ JSON.parse("[-797,830,-272,828,-396,818,-720,814,-195,812,-520,809,-319,804,206,802,-644,801,-443,796,932,795,-768,793,-242,791,-567,789,-892,786,-366,784,1009,784,159,783,-691,782,-490,778,-815,775,-290,774,-614,772,-414,768,-213,764,-538,762,-337,759,1038,758,-986,754,-461,753,914,753,1439,752,589,751,-260,750,1115,750,-1110,749,-384,745,991,744,-508,740,542,738,-308,737,1067,736,1268,734,-957,733,-432,732,943,732,-231,729,1144,729,-1081,729,819,727,-880,726,-355,725,1020,724,-1205,724,695,723,1220,722,-1004,721,-479,720,896,720,1421,719,-804,719,-279,718,1097,717,-1128,717,772,716,-403,713,973,713,1498,712,-727,712,1173,710,-1052,710,849,709,1374,708,-851,708,-326,707,1049,706,-1176,706,1574,705,725,705,-1500,704,1250,704,-450,703,925,702,1450,701,-775,701,-1624,700,-249,700,1126,700,-1099,699,276,699,801,698,-1424,698,1326,697,-373,696,1002,696,-1223,696,1527,695,-698,695,677,694,-1548,694,1202,693,1728,693,-497,692,878,692,-1347,692,1403,691,-822,691,-297,690,1078,690,229,689,1604,689,754,688,-1471,688,1279,687,-1796,686,-421,686,954,686,-1270,686,1480,685,-745,685,630,684,-1595,684,1155,684,-1070,683,305,683,1680,683,830,682,-1394,682,1356,681,506,681,-344,680,1031,680,-1194,680,181,679,1556,679,-669,679,706,679,-1518,678,1232,678,-993,678,382,677,1757,677,-468,677,907,676,-1318,676,1432,676,582,675,1108,674,-1117,674,258,674,1633,673,783,673,-1442,673,1308,672,-917,672,-1766,671,-391,671,984,671,-1241,670,1509,670,-716,670,659,669,-1566,669,1184,669,-1041,668,334,668,1710,668,-515,668,860,667,-1365,667,1385,666,-840,666,535,666,1060,665,-1165,665,210,665,1586,664,-639,664,736,664,-1489,664,1261,663,-964,663,1786,662,-439,662,936,662,-1289,662,1462,661,612,661,-1613,660,-238,660,1137,660,-1088,659,287,659,1662,659,812,658,-1413,658,1338,658,-887,657,488,657,-1737,657,1013,656,-1212,656,163,656,1538,656,-687,655,688,655,-1537,655,-161,655,1214,654,-1011,654,1739,654,-486,653,889,653,-1336,653,1414,652,564,652,-1661,652,1090,651,-1135,651,1615,650,765,650,-1460,650,1290,649,-935,649,440,649,-409,648,966,648,-1259,648,116,647,1491,647,-734,647,641,647,-1584,647,-209,646,1166,646,-1059,646,316,646,1691,645,842,645,-1383,645,1367,644,-858,644,517,644,1042,643,-1183,643,192,642,1567,642,-657,642,718,642,-1507,641,1243,641,-982,641,393,641,1768,640,-457,640,918,640,-1307,640,1443,639,594,639,1119,638,-1106,638,269,637,1644,637,794,637,-1431,636,1319,636,470,636,995,635,-1230,635,145,634,1520,634,-705,634,670,634,-1555,633,1195,633,-1029,633,346,633,1721,632,-504,632,871,632,-1354,632,1396,631,546,631,1072,630,-1153,630,222,630,1597,629,747,629,-1478,629,1272,628,-953,628,422,628,-428,627,948,627,-1277,627,98,627,1473,626,623,626,-1602,626,1148,625,-1077,625,298,625,1673,625,824,624,-1401,624,1349,623,499,623,1024,622,-1201,622,174,622,1549,622,700,621,-1525,621,1225,621,-1000,620,375,620,1750,620,-475,620,900,619,-1325,619,50,619,1425,619,-800,619,576,618,-1649,618,1101,618,-1124,617,251,617,1626,617,776,617,-1449,616,1301,616,452,615,977,615,-1248,615,127,614,1502,614,-723,614,652,614,-1573,613,1177,613,-1048,613,328,613,1703,612,853,612,-1372,612,1378,611,528,611,1053,610,-1172,610,729,609,-1496,609,1254,609,-971,608,404,608,-446,608,929,607,-1295,607,80,607,1455,607,-770,607,605,606,-1620,606,1130,606,-1095,606,280,605,1655,605,805,605,-1419,604,1331,604,481,604,1006,603,-1219,603,156,603,1531,602,681,602,-1543,602,1207,601,-1018,601,357,601,882,600,-1343,600,1407,600,557,599,1083,599,-1142,598,758,598,1283,597,433,597,959,596,-1266,596,109,596,1484,595,-741,595,634,595,-1591,595,1159,594,-1066,594,309,594,835,593,-1390,593,1360,593,510,592,1035,592,-1190,591,711,591,1236,590,-989,590,386,590,911,589,-1314,589,61,589,587,588,1112,587,-1113,587,262,587,787,586,1313,586,463,585,988,585,-1237,585,138,584,-712,584,663,584,-1562,584,1189,583,-1036,583,339,583,864,582,1389,582,539,581,1065,581,-1160,580,1590,580,-635,580,740,580,1265,579,-960,579,415,579,941,578,-1284,578,-759,577,616,577,1141,577,-1084,576,291,576,817,576,-33,575,1342,575,492,575,1017,574,-1208,574,-682,573,693,573,-1532,573,1218,572,-1007,572,368,572,893,571,-1332,571,569,571,1094,570,-1131,570,244,570,1619,569,769,569,1294,568,-930,568,445,568,970,567,-1255,567,-730,567,645,567,-1580,566,1170,566,-1054,566,321,566,846,565,1371,564,521,564,1047,564,-1178,563,1572,563,-653,563,722,563,1247,562,-978,562,397,562,923,561,-1302,561,598,560,1123,560,-1102,559,273,559,799,559,-51,558,1324,558,-901,558,474,558,999,557,-1226,557,-701,556,675,556,1200,556,-1025,556,350,555,875,555,551,554,1076,553,-1149,553,226,553,1601,553,-624,553,751,552,1276,552,-949,552,427,551,952,551,-1273,551,-748,550,627,550,1152,549,-1073,549,303,549,828,549,-22,548,-872,548,503,548,1028,547,-1197,547,179,547,-671,546,704,546,1229,546,-996,546,379,545,904,545,580,544,1105,543,-1120,543,255,543,-595,543,780,542,-69,542,1306,542,-919,542,456,542,981,541,-1244,541,131,541,-719,540,656,540,1182,540,-1043,539,332,539,857,539,-843,538,532,538,1058,537,-1167,537,208,537,1583,537,-642,537,733,536,1258,536,-967,536,408,536,934,535,-1291,535,84,535,-766,534,609,534,1134,534,-1091,533,284,533,-565,533,810,533,-40,532,1335,532,-890,532,485,532,1010,531,-1215,531,160,531,-689,531,686,531,1211,530,-1014,530,361,530,886,529,1412,529,562,528,1087,528,-1138,528,237,527,-613,527,762,527,-87,527,1288,526,-937,526,438,526,963,526,-1262,525,113,525,-737,525,638,525,1164,524,-1061,524,314,524,839,523,-11,523,1364,523,-861,523,514,522,1040,522,-1185,522,190,522,1565,521,-660,521,715,521,1240,521,-985,520,390,520,916,520,66,519,-784,519,591,519,1116,518,-1109,518,266,518,-583,518,792,518,1317,517,-908,517,467,517,992,516,-1233,516,142,516,-707,516,668,515,1193,515,-1032,515,343,515,868,514,1393,514,-831,513,544,513,1069,513,-1156,513,219,512,-631,512,744,512,1269,511,-955,511,420,511,945,511,95,510,-755,510,620,510,1145,509,-1079,509,296,509,821,508,-29,508,1346,508,-879,508,496,508,1022,507,-1203,507,172,507,-678,506,697,506,1222,506,-1003,506,372,505,898,505,48,505,1423,504,-802,504,573,504,1098,504,-1127,503,248,503,-602,503,774,503,1299,502,-926,502,449,502,974,502,-1251,501,124,501,-726,501,650,501,1175,500,-1050,500,325,500,850,499,1375,499,-850,499,526,499,1051,498,-1174,498,201,498,726,497,1251,497,-974,497,402,496,927,496,77,496,-773,495,602,495,1127,495,-1098,495,278,494,-572,494,803,494,1328,493,-897,493,478,493,1003,493,-1222,492,154,492,-696,492,679,492,1204,491,-1021,491,354,491,879,491,30,490,-820,490,555,490,1080,489,-1145,489,230,489,755,489,1281,488,-944,488,431,488,956,487,106,487,-744,487,631,486,1157,486,-1068,486,307,486,-543,485,832,485,-18,485,1357,485,-868,485,507,484,1033,484,-1192,484,183,484,-667,483,708,483,1233,483,-992,483,383,482,909,482,59,482,-791,481,584,481,1109,481,-1116,480,259,480,-590,480,785,480,1310,479,-915,479,460,479,985,479,-1240,478,135,478,-714,478,661,478,1186,477,-1039,477,336,477,861,477,11,476,1387,476,-838,476,537,476,1062,475,-1163,475,212,475,737,475,1263,474,-962,474,413,474,938,473,88,473,-762,473,613,473,1139,472,-1086,472,289,472,814,471,1339,471,-886,471,489,471,1015,470,-1210,470,165,470,-685,470,690,469,1215,469,-1010,469,365,469,891,468,41,468,-809,468,566,467,1091,467,-1134,467,241,467,-608,466,767,466,1292,466,-933,466,442,465,967,465,117,465,-732,464,643,464,1168,464,-1057,464,318,463,843,463,-7,463,1368,463,-856,462,1044,462,-1181,462,194,462,-656,461,719,461,1244,461,-980,460,395,460,920,460,70,460,-780,459,595,459,1120,459,-1104,459,271,458,796,458,1321,457,-904,457,471,457,997,457,-1228,457,147,456,-703,456,672,456,1197,456,-1028,455,347,455,873,455,23,454,-827,454,548,454,1073,454,-1152,453,223,453,-627,453,749,453,1274,452,-951,452,424,452,949,452,99,451,-751,451,625,451,1150,451,-1075,450,825,450,1350,449,-875,449,1026,449,-1199,448,176,448,-674,448,701,448,1226,447,-999,447,377,447,902,447,52,446,1427,446,-798,446,577,446,1102,446,-1123,445,253,445,778,445,1303,444,-922,444,453,444,978,444,-721,443,654,443,1179,442,-1046,442,854,442,5,441,-845,441,530,441,1055,441,-1170,440,205,440,730,440,1256,439,-969,439,406,439,931,439,-769,438,606,438,1132,438,-1093,437,282,437,807,437,1332,436,-893,436,1008,436,-1217,436,683,435,1208,435,-1017,434,884,434,34,434,1409,433,-816,433,559,433,1084,433,-1141,432,234,432,760,432,-90,432,1285,431,-940,431,435,431,960,431,110,431,-739,430,636,430,1161,430,-1064,430,836,429,-14,429,-863,428,1037,428,-1188,428,187,428,712,427,1238,427,-987,427,913,426,-787,425,588,425,1114,425,-1111,425,264,425,789,424,-61,424,-911,424,464,423,990,423,-1235,423,140,423,-710,422,665,422,1190,422,-1035,422,866,421,16,421,-834,421,541,420,1066,420,-1159,420,216,420,742,419,1267,419,-958,419,417,419,942,418,92,418,-757,418,618,418,1143,417,-1082,417,818,416,-32,416,-881,416,1019,415,-1206,415,694,415,1219,414,-1005,414,895,413,-805,413,570,413,1095,412,-1129,412,246,412,771,412,-79,411,1296,411,-929,411,446,411,972,411,-728,410,647,410,1172,409,-1053,409,322,409,848,409,-2,409,-852,408,1048,408,-1177,408,198,407,724,407,1249,407,-976,406,399,406,924,406,-776,405,600,405,1125,405,-1100,405,800,404,-50,404,-900,404,476,403,1001,403,-1224,403,151,403,676,402,-1024,402,352,402,877,401,1402,401,-823,401,552,401,1077,400,-1148,400,753,399,-947,399,428,399,953,398,-746,398,629,398,1154,397,-1071,397,304,397,829,397,-20,396,-870,396,1030,396,-1195,395,705,395,-994,394,381,394,906,394,-794,393,581,393,1107,393,-1118,393,782,392,-68,392,-918,392,457,391,983,391,658,390,-1042,390,333,390,859,389,-841,389,1059,388,-1166,388,209,388,735,387,1260,387,-965,387,410,387,935,386,611,386,1136,385,-1089,385,286,385,811,385,-39,384,-888,384,487,384,1012,384,-1213,383,162,383,687,383,-1012,382,363,382,888,382,-812,381,563,381,1089,381,-1136,381,239,381,764,380,-86,380,-936,380,439,380,965,379,640,378,1165,378,-1060,378,315,378,841,377,-9,377,-859,377,1041,376,-1184,376,717,376,-983,375,392,375,917,375,-782,374,593,374,1118,374,-1107,373,793,373,-57,373,-906,372,469,372,994,372,144,372,669,371,1194,371,-1030,371,345,371,870,370,1395,370,-830,370,545,370,1070,369,-1154,369,221,369,746,369,1271,368,-954,368,421,368,947,367,97,367,622,367,1147,366,-1078,366,297,366,823,366,-877,365,498,365,1023,365,-1202,365,699,364,-1001,364,374,363,899,363,49,363,-801,363,575,362,1100,362,-1125,362,775,361,-925,361,451,361,976,360,651,360,1176,359,-1049,359,852,359,2,358,1377,358,-848,358,527,358,1052,358,-1173,358,728,357,-972,356,403,356,928,356,79,356,-771,355,604,355,1129,355,-1096,355,804,354,1330,354,-895,354,480,354,1005,353,680,353,-1019,352,881,352,31,351,-819,351,556,351,1082,351,-1143,350,757,350,1282,350,-943,349,432,349,958,349,108,349,633,348,1158,348,-1067,348,834,347,-16,347,1359,347,-866,347,509,347,1034,346,-1191,346,710,346,-990,345,385,345,910,345,60,344,-789,344,586,344,1111,344,-1114,344,786,343,-64,343,1312,343,-913,343,462,342,987,342,662,341,1188,341,-1037,341,863,340,13,340,-837,340,538,340,1064,339,-1161,339,739,339,-961,338,414,338,940,338,90,337,615,337,1140,337,-1085,337,816,336,-34,336,1341,336,-884,336,491,335,1016,335,692,334,-1008,334,367,334,892,333,42,333,-807,333,568,333,1093,332,-1132,332,768,332,-82,332,-931,331,444,331,969,331,644,330,1169,330,-1055,330,845,329,-5,329,-855,329,520,329,1045,328,721,328,-979,327,396,327,922,327,72,326,597,326,1122,326,-1103,326,798,325,-52,325,-902,325,473,324,998,324,148,324,674,323,1199,323,-1026,323,349,323,874,322,24,322,-826,322,550,322,1075,321,-1150,321,225,321,750,321,-950,320,426,320,951,320,101,320,626,319,1151,319,-1074,319,827,318,-23,318,-873,318,502,318,1027,317,703,317,-997,316,378,316,903,316,54,315,579,315,1104,315,-1121,315,254,314,779,314,-70,314,1305,314,-920,314,455,314,980,313,130,313,655,313,1181,312,-1044,312,856,312,6,311,-844,311,531,311,1057,311,207,310,732,310,-968,309,407,309,933,309,83,309,608,308,1133,308,-1092,308,283,308,809,307,-41,307,-891,307,484,307,1009,306,159,306,685,306,1210,305,-1015,305,360,305,885,305,35,305,-814,304,561,304,1086,304,236,304,761,303,-89,303,-938,303,437,303,962,302,112,302,637,302,1163,301,-1062,301,313,301,838,301,-12,301,513,300,1039,300,189,300,714,299,-986,299,389,299,915,298,65,298,590,298,1115,297,-1110,297,265,297,791,297,-59,296,-909,296,466,296,991,296,141,295,667,295,1192,295,-1033,295,342,295,867,294,17,294,543,294,1068,293,218,293,743,293,-956,292,419,292,944,292,94,291,619,291,1144,291,-1080,291,295,290,820,290,-30,290,1020,289,171,289,696,289,-1004,288,371,288,897,288,47,287,572,287,1097,287,247,286,773,286,-77,286,448,285,973,285,123,285,649,285,1174,284,-1051,284,324,284,849,284,-1,283,525,283,1050,283,200,282,725,282,-975,282,401,281,926,281,76,281,601,281,1126,280,-1099,280,277,280,802,280,-48,279,477,279,1002,279,153,278,678,278,1203,278,-1022,278,878,277,29,277,-821,277,554,277,1079,276,-1146,276,229,276,754,276,-95,275,430,275,955,275,105,274,630,274,1156,274,-1069,274,306,273,831,273,-19,273,1032,272,182,272,707,272,-993,271,382,271,908,271,58,270,583,270,1108,270,258,269,784,269,-66,269,459,269,984,268,134,268,660,268,1185,267,-1040,267,335,267,860,267,10,266,1061,266,211,266,736,265,-114,265,412,265,937,264,87,264,612,264,1138,263,-1087,263,288,263,813,263,-37,262,488,262,1014,262,164,262,689,261,-1011,261,890,260,40,260,-810,260,1090,259,240,259,766,259,-84,259,441,258,966,258,116,258,642,257,1167,257,-1058,257,317,257,842,256,-8,256,1043,255,193,255,718,255,-132,255,-981,254,394,254,919,254,69,254,1119,253,270,253,795,252,-55,252,470,252,995,252,146,251,671,251,-1029,250,346,250,872,250,22,250,1072,249,222,249,748,249,-102,248,423,248,948,248,98,247,1149,247,-1076,247,299,246,824,246,-26,246,500,246,1025,245,175,245,700,245,-150,244,-1000,244,376,244,901,244,51,243,1101,243,252,243,777,242,-73,242,452,242,977,241,128,241,1178,240,-1047,240,328,240,853,240,4,240,529,239,1054,239,204,239,729,238,-120,238,405,238,930,237,80,237,1131,237,281,236,806,236,-44,236,481,235,1007,235,157,235,1207,234,-1018,234,883,234,33,233,558,233,1083,233,233,232,759,232,-91,232,434,232,959,231,109,231,1160,230,310,230,835,230,-15,229,511,229,1036,229,186,229,711,228,-139,228,-988,228,62,227,587,227,1113,226,263,226,788,226,-62,226,463,225,989,225,139,225,-1036,224,339,224,865,224,15,223,-835,223,540,223,1065,223,215,222,741,222,-109,222,416,221,941,221,91,221,292,220,817,220,-33,219,493,219,1018,219,168,219,-157,218,-1006,218,369,218,44,217,569,217,1094,216,245,216,770,216,-80,216,445,215,970,215,121,215,-1579,214,321,214,847,214,-3,213,522,213,1047,213,197,212,723,212,-127,212,-977,212,398,212,923,211,73,211,-777,211,274,210,799,210,-51,209,-901,209,475,209,1000,209,150,209,-1025,208,351,208,26,207,551,207,227,206,752,206,-98,206,427,205,952,205,103,205,-747,205,303,204,828,204,-21,203,504,203,1029,203,179,202,-145,202,-995,202,55,201,1106,200,256,200,781,200,-69,200,456,199,982,199,132,199,-1043,198,332,198,8,197,533,197,1058,197,208,196,734,196,-116,196,-966,196,409,196,84,195,285,194,810,194,-40,194,-889,193,486,193,1011,193,161,193,-1013,192,362,192,37,191,562,191,1088,191,238,190,763,190,-87,190,438,189,964,189,114,189,314,188,840,188,-10,187,515,187,1040,187,190,187,-134,186,-984,186,66,185,267,184,792,184,-58,184,-907,183,468,183,993,183,143,183,-1031,182,344,182,19,181,544,181,220,181,745,180,-105,180,-955,180,420,180,945,179,96,179,296,178,822,178,-28,178,497,177,1022,177,172,177,-152,176,-1002,176,373,176,48,175,249,175,774,174,-76,174,-926,174,450,174,975,173,125,173,326,172,1,172,526,171,1051,171,202,171,-123,170,-973,170,78,169,278,169,803,168,-46,168,-896,168,479,168,1004,167,154,167,1205,166,355,166,30,166,231,165,756,165,-94,164,-944,164,431,164,957,164,107,163,307,163,-17,162,508,162,1033,161,183,161,-141,161,384,160,59,160,260,159,785,159,-65,158,-914,158,461,158,986,158,136,157,337,157,12,156,1063,155,213,155,-112,155,89,154,289,153,-35,152,-885,152,490,152,1015,152,165,152,-159,151,366,151,41,150,242,149,767,149,-83,149,443,148,118,148,319,147,-6,146,-856,146,1044,146,195,146,-130,145,395,145,71,144,271,143,797,143,-53,143,-903,143,472,142,997,142,147,142,348,141,23,141,1074,140,224,140,749,139,-101,139,100,138,301,137,-24,137,-874,137,1026,136,177,136,-148,135,1227,135,377,135,53,135,253,134,778,133,-71,133,454,133,129,132,330,132,5,131,-845,131,1056,130,206,130,-119,130,406,129,82,129,282,128,-42,127,158,127,-166,126,359,126,34,125,1085,124,235,124,760,124,-90,124,111,123,312,122,-13,121,-863,121,1038,121,188,121,-137,120,388,120,64,119,264,118,790,118,-60,118,990,117,140,117,341,116,16,116,1067,115,217,115,-108,114,418,114,93,113,294,113,-31,112,494,112,170,111,1220,111,370,110,46,110,246,109,772,109,-78,108,122,108,-728,107,323,107,-2,106,-852,106,1049,106,199,105,-126,105,1249,105,400,104,75,104,276,103,-49,103,476,102,152,102,-698,102,352,101,28,100,228,100,-96,99,429,99,104,98,-746,98,305,97,-20,97,505,96,181,96,-669,96,1231,95,381,95,57,95,-793,94,257,94,783,93,-67,93,458,93,133,92,334,91,9,91,210,90,-640,90,-115,90,1261,89,411,89,86,89,-764,89,287,88,-38,87,487,87,163,87,-687,86,363,86,39,85,-811,85,239,84,-610,84,-85,84,440,83,115,83,-734,83,316,82,-9,82,192,81,-658,81,1242,80,393,80,68,79,-782,79,269,79,-56,78,469,78,994,77,145,77,-705,77,345,76,21,76,221,75,-629,75,-103,74,422,74,97,74,-753,73,298,73,-27,72,174,71,-676,71,375,71,50,70,251,69,-599,69,-74,69,451,68,127,68,-723,68,327,67,3,66,203,66,-647,65,1254,65,404,65,79,64,-771,64,280,63,805,63,-45,63,480,63,1006,62,156,62,-694,62,356,61,232,60,-617,60,-92,59,433,59,108,58,-741,58,1159,58,309,58,-541,57,-16,57,185,56,-665,56,386,55,61,55,262,54,-588,54,-63,54,462,53,138,53,-712,53,1188,52,338,52,214,51,-635,50,415,50,90,49,-759,49,291,48,-559,48,1017,47,167,47,-683,47,368,46,244,45,-606,45,-81,44,444,44,969,44,120,43,-730,43,1170,43,320,43,-530,42,196,41,-654,41,397,40,273,39,-577,39,474,38,149,38,-701,37,350,37,226,35,-624,35,426,35,102,34,-748,34,1152,34,302,33,-548,33,1028,32,178,32,-672,32,379,31,255,30,-595,30,455,29,981,29,131,28,-719,28,331,28,-518,27,207,26,-642,26,408,25,-766,25,1134,24,284,24,-566,24,160,23,-690,22,361,22,237,20,-613,20,437,20,113,19,-737,19,1163,18,313,18,-536,18,1039,17,189,17,-660,17,390,16,-784,15,1116,15,266,15,-584,15,992,14,142,13,-708,13,343,13,-507,12,219,11,-631,11,419,10,-755,10,1145,9,295,9,-555,9,1021,8,171,8,-679,7,1222,7,372,7,1098,6,248,5,-602,5,124,4,-726,4,1174,3,325,3,-525,3,201,2,-649,2,401,1,-773,0,1127,0,277,0,-573,0,1003,-1,153,-2,-697,-2,354,-2,-496,-3,230,-4,-620,-4,1280,-4,106,-5,-744,-5,1156,-6,306,-6,-543,-6,1032,-7,182,-7,-667,-8,1233,-8,383,-8,-791,-9,1109,-9,259,-10,-591,-10,1310,-10,135,-11,-715,-11,336,-12,-514,-12,212,-13,-638,-13,412,-14,-762,-15,1138,-15,288,-15,-561,-15,1339,-16,1014,-16,164,-17,-685,-17,1215,-17,365,-17,-485,-18,241,-19,-609,-19,117,-20,-733,-20,318,-21,-532,-21,1368,-22,1043,-22,194,-22,-656,-23,394,-23,-456,-23,-780,-24,1120,-24,270,-25,-580,-25,146,-26,-704,-26,1197,-27,347,-27,-503,-27,1397,-27,223,-28,-627,-28,-426,-29,-751,-30,1149,-30,300,-30,-550,-30,1025,-31,176,-32,-674,-32,376,-32,-474,-33,1427,-33,-798,-33,252,-34,-598,-34,1303,-34,-397,-35,128,-35,-722,-35,329,-36,-521,-36,1379,-37,1055,-37,205,-37,-645,-38,-444,-38,-769,-39,281,-40,-568,-40,1332,-40,157,-41,-692,-41,358,-42,-492,-42,1409,-42,234,-43,-616,-43,-415,-44,-740,-45,311,-45,-539,-46,1361,-46,1037,-46,187,-47,-663,-47,387,-48,-462,-48,1438,-48,-787,-48,263,-49,-586,-49,-386,-50,139,-50,1514,-50,-710,-50,340,-51,-510,-51,1390,-52,216,-52,-634,-53,-433,-53,-758,-54,293,-55,-557,-55,-357,-56,169,-56,-681,-56,369,-57,-481,-57,1420,-57,-805,-58,245,-58,-605,-58,-404,-59,1496,-60,-729,-60,322,-60,-528,-61,198,-62,-652,-62,-451,-63,1449,-63,-776,-63,275,-64,-575,-64,-375,-65,151,-65,-699,-66,351,-66,-499,-66,1402,-67,1077,-67,227,-68,-623,-68,-422,-69,-747,-69,304,-70,-546,-70,180,-71,-670,-71,380,-72,-469,-72,1431,-73,-794,-73,1106,-73,256,-73,-593,-73,-393,-74,132,-75,-717,-75,333,-75,-517,-76,1384,-76,209,-77,-641,-77,-440,-78,1460,-78,-765,-78,1136,-79,286,-79,-564,-79,-364,-80,162,-80,-688,-81,362,-81,-487,-81,1413,-82,238,-83,-611,-83,-411,-84,-735,-84,315,-85,-535,-85,191,-86,-659,-86,392,-87,-458,-87,-783,-88,268,-88,-582,-89,-382,-89,144,-90,-706,-90,344,-91,-506,-91,220,-92,-630,-92,-429,-93,1471,-93,-754,-94,297,-94,-553,-94,173,-96,-677,-96,374,-96,-476,-97,250,-98,-600,-98,-400,-99,-724,-99,326,-100,-524,-100,202,-101,-648,-102,-447,-102,-772,-103,279,-104,-571,-104,-370,-105,155,-105,-695,-105,355,-106,-494,-106,231,-107,-618,-107,-418,-108,-742,-109,308,-109,-542,-110,184,-111,-666,-111,385,-112,-465,-112,261,-113,-589,-113,-389,-114,-713,-115,337,-115,-512,-116,213,-117,-636,-117,-436,-118,-760,-118,290,-119,-560,-119,1340,-120,166,-120,-684,-121,367,-121,-483,-121,243,-123,-607,-123,-407,-124,-731,-124,319,-125,-531,-125,195,-126,-655,-126,396,-127,-454,-127,272,-128,-578,-129,1322,-129,148,-130,-702,-130,349,-131,-501,-131,225,-132,-625,-132,-425,-133,-749,-134,301,-134,-549,-135,1352,-135,177,-136,-673,-136,378,-137,-472,-137,1428,-137,254,-138,-596,-138,1304,-139,-395,-139,130,-139,-720,-140,330,-140,-519,-140,206,-142,-643,-142,-443,-143,283,-144,-567,-144,1334,-145,484,-145,159,-145,-691,-145,360,-146,-490,-146,236,-148,-614,-148,-414,-149,-738,-149,312,-150,-537,-150,188,-151,-661,-151,389,-152,-461,-152,1439,-153,265,-153,-585,-154,1315,-154,141,-155,-709,-155,342,-156,-508,-156,218,-157,-632,-157,1268,-158,-432,-158,294,-159,-556,-160,1345,-160,495,-160,170,-161,-680,-161,371,-162,-479,-162,1421,-162,247,-163,-603,-163,1297,-164,448,-164,-402,-164,123,-165,-727,-165,324,-165,-526,-166,1374,-166,200,-167,-650,-167,1250,-167,-450,-168,1451,-168,276,-169,-574,-169,1327,-170,477,-170,152,-170,-698,-171,353,-171,-497,-172,229,-173,-621,-173,1279,-173,-420,-174,305,-175,-544,-175,1356,-176,181,-176,-668,-177,1232,-177,-468,-178,1433,-178,258,-179,-592,-179,1309,-179,459,-180,134,-180,335,-181,-515,-181,1385,-182,211,-183,-639,-183,1261,-183,-439,-184,287,-185,-562,-185,1338,-185,488,-186,163,-186,-686,-186,-486,-187,1414,-188,240,-189,-610,-189,1290,-189,-409,-190,317,-191,-533,-191,1367,-192,193,-192,-657,-193,1243,-193,-457,-193,1444,-194,269,-195,-581,-195,1320,-195,470,-196,145,-196,346,-197,-504,-197,1396,-198,222,-198,-628,-199,1272,-199,-427,-199,1473,-200,299,-201,-551,-201,1349,-201,175,-202,-675,-202,1225,-203,-475,-203,1426,-204,251,-204,-599,-205,1302,-205,452,-205,1178,-207,328,-207,-522,-207,1378,-207,204,-208,-646,-208,1254,-209,-445,-209,1455,-210,280,-211,1656,-211,-569,-211,1331,-211,481,-212,156,-212,-693,-212,1207,-213,-493,-213,1408,-214,233,-214,-617,-215,1284,-215,-416,-216,1484,-216,1160,-217,310,-217,-540,-217,1360,-217,186,-218,-664,-218,1236,-219,-464,-219,1437,-220,262,-221,-587,-221,1313,-221,463,-221,1189,-223,339,-223,-511,-223,1389,-224,215,-224,-635,-225,1265,-225,-434,-226,1466,-226,1141,-227,292,-227,-558,-227,1342,-227,168,-228,-682,-228,1218,-229,-482,-229,1419,-230,244,-231,-606,-231,1295,-231,445,-232,1495,-232,1171,-233,321,-233,-529,-233,1371,-234,197,-234,-653,-235,1247,-235,-452,-236,1448,-236,274,-237,-576,-237,1324,-238,474,-238,150,-238,-700,-239,1200,-239,350,-239,-500,-239,1401,-240,226,-241,-624,-241,1277,-241,1477,-242,1153,-243,303,-243,-547,-243,1353,-244,179,-245,-671,-245,1229,-245,1430,-246,255,-247,-594,-247,1306,-248,456,-248,1507,-249,1182,-249,332,-249,-518,-250,1383,-250,208,-251,-642,-251,1259,-252,1459,-253,285,-253,-565,-254,1335,-254,161,-255,-689,-255,1211,-256,-489,-256,1412,-256,237,-257,-612,-258,1288,-258,1488,-259,1164,-259,314,-260,-536,-260,1364,-260,190,-261,-660,-261,1240,-262,1441,-263,267,-264,-583,-264,1317,-264,1518,-265,-707,-265,1193,-266,-507,-266,1394,-267,219,-268,-631,-268,1270,-268,1470,-269,1146,-270,296,-270,-554,-270,1346,-271,172,-272,-678,-272,1222,-272,1423,-273,249,-274,-601,-274,1299,-275,1500,-276,1175,-276,325,-277,-525,-277,1376,-277,201,-278,-649,-278,1252,-279,1452,-280,278,-281,-572,-281,1328,-281,1529,-282,-696,-282,1204,-283,-495,-283,1405,-284,230,-285,-619,-285,1281,-285,1482,-286,1157,-287,307,-287,-543,-287,1358,-288,183,-289,-667,-289,1234,-289,1434,-290,260,-291,-590,-291,1310,-292,1511,-293,-714,-293,1186,-293,-514,-294,1387,-294,212,-295,-637,-295,1263,-296,1463,-297,289,-298,-561,-298,1339,-298,-685,-299,1215,-300,1416,-301,242,-302,-608,-302,1292,-302,1493,-303,1168,-304,-532,-305,1369,-305,194,-306,-656,-306,1245,-307,1445,-308,271,-308,-579,-309,1321,-309,1522,-310,-703,-310,1197,-311,1398,-312,224,-313,-626,-313,1274,-313,1475,-314,-550,-315,1351,-316,-674,-317,1227,-317,1427,-318,253,-319,-597,-320,1504,-321,1179,-322,1380,-323,205,-323,-644,-324,1256,-324,1457,-325,282,-326,-568,-326,-692,-328,1209,-328,1409,-329,235,-330,-615,-330,1486,-332,1161,-333,-539,-333,1362,-334,187,-334,-662,-335,1238,-335,1438,-336,-586,-337,-710,-339,1190,-339,1391,-340,217,-341,-633,-342,1468,-343,-557,-344,-681,-346,1420,-347,-604,-349,1497,-350,-651,-353,1450,-354,-575,-356,-699,-357,1402,-359,-622,-360,1479,-362,-669,-364,1432,-366,-593,-367,-717,-369,-640,-372,1461,-373,-687,-376,1413,-378,-611,-379,-735,-380,-658,-383,1767,-384,-706,-388,-629,-391,-676,-395,1749,-396,-724,-400,-647,-403,-694,-407,-665,-415,-712,-420,1465,-424,-683,-427,-654,-435,-701,-440,-672,-448,-719,-453,1706,-454,-690,-461,-737,-467,-708,-475,-679,-483,-726,-489,-697,-498,-744,-503,-715,-512,-686,-521,-733,-527,-704,-537,-675,-547]");
// src/site.js
var DHAKA = {
	city: "Dhaka",
	code: "DAC",
	lat: 23.8433,
	lon: 90.3978,
	tz: "Asia/Dhaka"
};
var U = (id) => "unsplash:" + id;
var DEFAULTS = {
	contact: {
		phone: "+880 1715-330358",
		whatsapp: "+880 1715-330358",
		email: "info@alhaqqint.com",
		address: "50, Naya Paltan, DIT Extension Road, Dhaka-1000",
		map: "",
		hours: "",
		facebook: ""
	},
	notice: {
		on: false,
		text: "",
		link: ""
	},
	text: {
		slogan: "True to every journey",
		seoTitle: "AL-HAQQ INTERNATIONAL | Air tickets, visas, Umrah and holidays from Dhaka",
		seoDesc: "Travel agency in Naya Paltan, Dhaka. International air tickets, visa support, Umrah packages, corporate travel and private holidays.",
		heroTitle: "Wherever you’re headed, it starts in Dhaka.",
		heroLead: "Air tickets, visas, Umrah and private holidays, arranged by one team in Naya Paltan.",
		flightsTitle: "Flights to any country",
		flightsLead: "Times and guide prices in your own currency, for more than 4,000 airports.",
		placesTitle: "Five places to start from",
		placesLead: "Have somewhere else in mind? Tell us and we will plan that instead.",
		servicesTitle: "One office for the whole journey",
		howTitle: "From first message to take-off",
		ratesTitle: "Check an exchange rate",
		ratesLead: "For the money of any country, before you travel or send money home.",
		contactTitle: "Tell us about your trip",
		contactLead: "Send the basics and we will reply with options. If you would rather talk, call or visit the office."
	},
	places: [
		{
			city: "Dubai",
			code: "DXB",
			lat: 25.2528,
			lon: 55.3644,
			tz: "Asia/Dubai",
			title: "Dubai",
			img: U("1512453979798-5ea266f8880c"),
			pos: 42,
			alt: "Dubai skyline with the Burj Khalifa at sunset",
			text: "City hotels, desert safaris and yacht cruises, with help through arrival at the airport.",
			on: true
		},
		{
			city: "Madinah",
			code: "MED",
			lat: 24.5534,
			lon: 39.7051,
			tz: "Asia/Riyadh",
			title: "Madinah and Makkah",
			img: U("1591604129939-f1efa4d9f7fa"),
			pos: 78,
			alt: "Al-Masjid an-Nabawi in Madinah with its green dome",
			text: "Guided Umrah packages covering visa, flights, hotels and transport between the two cities.",
			on: true
		},
		{
			city: "Malé",
			code: "MLE",
			lat: 4.1918,
			lon: 73.529,
			tz: "Indian/Maldives",
			title: "Maldives",
			img: U("1514282401047-d79a71a590e8"),
			pos: 50,
			alt: "Overwater villas on a turquoise lagoon in the Maldives",
			text: "Overwater villas and private islands, with the seaplane or speedboat transfer arranged for you.",
			on: true
		},
		{
			city: "Paris",
			code: "CDG",
			lat: 49.0097,
			lon: 2.5479,
			tz: "Europe/Paris",
			title: "Paris",
			img: U("1502602898657-3e91760cbb34"),
			pos: 64,
			alt: "The Eiffel Tower beside the Seine in Paris",
			text: "Schengen visa help, flights and small hotels within walking distance of what you came to see.",
			on: true
		},
		{
			city: "Zurich",
			code: "ZRH",
			lat: 47.4582,
			lon: 8.5555,
			tz: "Europe/Zurich",
			title: "Swiss Alps",
			img: U("1530122037265-a5f1f91d3b99"),
			pos: 60,
			alt: "Lauterbrunnen valley with cliffs, chalets and a river",
			text: "Mountain villages by train, planned around the weather and the pace your family likes.",
			on: true
		}
	],
	services: [
		{
			id: "air",
			t: "Air tickets",
			d: "Economy, business and first class on international airlines. We compare routes and fares, and explain the change and refund rules before you pay.",
			on: true
		},
		{
			id: "visa",
			t: "Visa support",
			d: "A clear document list, form filling, appointment booking and a check of the whole file before it goes to the embassy. The decision is always the embassy's.",
			on: true
		},
		{
			id: "umrah",
			t: "Umrah",
			d: "Guided packages for individuals, families and groups, with visa, flights, hotels and transport handled together.",
			on: true
		},
		{
			id: "work",
			t: "Company travel",
			d: "One contact for your team's tickets, visas and hotels, with every trip kept on a single schedule.",
			on: true
		}
	],
	steps: [
		{
			t: "Tell us the trip",
			d: "Where, when and how many people. A message or a phone call is enough."
		},
		{
			t: "Compare options",
			d: "We send flights, hotels and a clear price. Change anything you like."
		},
		{
			t: "Papers and visa",
			d: "We list the documents, book the appointment and check your file before it goes in."
		},
		{
			t: "Fly",
			d: "Tickets and itinerary in your hand, and our number to call if plans change."
		}
	]
};
var str = (v, n) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]+/g, " ").trim().slice(0, n), url = (v) => {
	const s = str(v, 400);
	return /^https:\/\/[^\s"'<>\\]+$/.test(s) ? s : "";
};
var photoOk = (v) => /^unsplash:[\w-]{8,60}$/.test(v) || /^\/media\/[a-f0-9]{16,64}\.(webp|jpg)$/.test(v) || url(v) === v && !!v && !/\.png(\?|$)/i.test(v);
var zone = (z) => {
	try {
		new Intl.DateTimeFormat("en", { timeZone: z });
		return true;
	} catch {
		return false;
	}
};
function clean(s) {
	s = s && typeof s === "object" ? s : {};
	const D = DEFAULTS, c = s.contact || {}, n = s.notice || {}, t = s.text || {}, or = (v, d, k) => str(v, k) || d;
	const places = (Array.isArray(s.places) ? s.places : D.places).slice(0, 12).filter((p) => p && /^[A-Z]{3}$/.test(p.code) && str(p.city, 40) && Math.abs(+p.lat) <= 90 && Math.abs(+p.lon) <= 180 && zone(p.tz) && photoOk(p.img)).map((p) => ({
		city: str(p.city, 40),
		code: p.code,
		lat: +p.lat,
		lon: +p.lon,
		tz: p.tz,
		title: or(p.title, str(p.city, 40), 60),
		img: p.img,
		pos: Math.max(0, Math.min(100, Math.round(+p.pos) || 0)),
		alt: or(p.alt, or(p.title, p.city, 60), 160),
		text: str(p.text, 260),
		on: p.on !== false
	}));
	return {
		contact: {
			phone: or(c.phone, D.contact.phone, 40),
			whatsapp: or(c.whatsapp, D.contact.whatsapp, 40),
			email: /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(str(c.email, 120)) ? str(c.email, 120) : D.contact.email,
			address: or(c.address, D.contact.address, 200),
			map: url(c.map),
			hours: str(c.hours, 120),
			facebook: url(c.facebook)
		},
		notice: {
			on: n.on === true && !!str(n.text, 200),
			text: str(n.text, 200),
			link: url(n.link)
		},
		text: Object.fromEntries(Object.entries(D.text).map(([k, d]) => [k, or(t[k], d, k === "slogan" ? 48 : 320)])),
		places: places.some((p) => p.on) ? places : D.places,
		services: D.services.map((d) => {
			const x = (Array.isArray(s.services) ? s.services : []).find((y) => y?.id === d.id) || d;
			return {
				id: d.id,
				t: or(x.t, d.t, 50),
				d: or(x.d, d.d, 400),
				on: x.on !== false
			};
		}),
		steps: D.steps.map((d, i) => {
			const x = (Array.isArray(s.steps) ? s.steps : [])[i] || d;
			return {
				t: or(x.t, d.t, 50),
				d: or(x.d, d.d, 200)
			};
		})
	};
}
var digits = (p) => {
	const d = String(p).replace(/\D/g, "");
	return d.startsWith("0") && !d.startsWith("00") ? "88" + d : d.replace(/^00/, "");
};
var digitsTel = (p) => "+" + digits(p), tel = (p) => "tel:+" + digits(p), wa = (c, t) => `https://wa.me/${digits(c.whatsapp)}?text=${encodeURIComponent(t || "Assalamu Alaikum, I have a travel inquiry.")}`;
var map = (c) => c.map || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.address);
var photo = (img, w) => img.startsWith("unsplash:") ? `https://images.unsplash.com/photo-${img.slice(9)}?fit=crop&w=${w}&q=72&fm=webp` : img;
var R$2 = Math.PI / 180;
function km(a, b) {
	const h = Math.sin((b.lat - a.lat) * R$2 / 2) ** 2 + Math.cos(a.lat * R$2) * Math.cos(b.lat * R$2) * Math.sin((b.lon - a.lon) * R$2 / 2) ** 2;
	return Math.round(12742 * Math.asin(Math.sqrt(h)) / 10) * 10;
}
var SiteCtx = import_react.createContext(DEFAULTS);
var useSite = () => import_react.useContext(SiteCtx);
// src/Globe.jsx
var R$1 = Math.PI / 180, vec = (lon, lat) => {
	const c = Math.cos(lat * R$1);
	return [
		c * Math.sin(lon * R$1),
		Math.sin(lat * R$1),
		c * Math.cos(lon * R$1)
	];
};
var DOTS = [];
for (let i = 0; i < land_default.length; i += 2) DOTS.push(vec(land_default[i] / 10, land_default[i + 1] / 10));
var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function slerp(a, b, t) {
	const w = Math.acos(Math.min(1, dot(a, b))), s = Math.sin(w), x = Math.sin((1 - t) * w) / s, y = Math.sin(t * w) / s;
	return a.map((v, i) => v * x + b[i] * y);
}
function sun() {
	const d = /* @__PURE__ */ new Date(), day = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
	return vec((12 - d.getUTCHours() - d.getUTCMinutes() / 60) * 15, -23.44 * Math.cos((day + 10) * 2 * Math.PI / 365));
}
var ease = (t) => 1 - (1 - t) ** 3, HOME = vec(DHAKA.lon, DHAKA.lat);
function Globe({ place, onDrag }) {
	const ref = import_react.useRef(null), api = import_react.useRef(null), cb = import_react.useRef(onDrag);
	cb.current = onDrag;
	import_react.useEffect(() => {
		const cv = ref.current, g = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
		let W = 0, H = 0, u = 1, raf = 0, view = {
			lon: 78,
			lat: 16
		}, from = view, to = view, start = 0, prog = 1, dest = null, drag = null, shown = true;
		const aim = (p) => {
			const m = slerp(HOME, vec(p.lon, p.lat), .5);
			return {
				lon: Math.atan2(m[0], m[2]) / R$1,
				lat: Math.asin(m[1]) / R$1 * .8
			};
		};
		function draw() {
			const r = Math.min(W, H) * .43, cx = W / 2, cy = H / 2, a = view.lon * R$1, b = view.lat * R$1, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
			const rot = (v) => {
				const x = v[0] * ca - v[2] * sa, z = v[0] * sa + v[2] * ca;
				return [
					x,
					v[1] * cb - z * sb,
					v[1] * sb + z * cb
				];
			};
			g.clearRect(0, 0, W, H);
			const s = sun(), sr = rot(s);
			let q = g.createRadialGradient(cx, cy, r * .96, cx, cy, r * 1.16);
			q.addColorStop(0, "rgba(126,160,255,.34)");
			q.addColorStop(1, "rgba(126,160,255,0)");
			g.fillStyle = q;
			g.beginPath();
			g.arc(cx, cy, r * 1.16, 0, 7);
			g.fill();
			q = g.createRadialGradient(cx + sr[0] * r * .7, cy - sr[1] * r * .7, 0, cx, cy, r * 1.5);
			q.addColorStop(0, sr[2] > -.3 ? "#3a5fc4" : "#1c3580");
			q.addColorStop(.6, "#1a3179");
			q.addColorStop(1, "#0f1e4d");
			g.fillStyle = q;
			g.beginPath();
			g.arc(cx, cy, r, 0, 7);
			g.fill();
			const size = r * .0088, lit = new Path2D(), dim = new Path2D();
			for (const v of DOTS) {
				const p = rot(v);
				if (p[2] < .04) continue;
				const k = size * (.45 + .55 * p[2]), t = dot(v, s) > -.05 ? lit : dim, x = cx + p[0] * r, y = cy - p[1] * r;
				t.moveTo(x + k, y);
				t.arc(x, y, k, 0, 7);
			}
			g.fillStyle = "#7f9ae6";
			g.fill(dim);
			g.fillStyle = "#f3dfae";
			g.fill(lit);
			if (!dest) return;
			const D = vec(dest.lon, dest.lat), lift = Math.min(.3, Math.acos(dot(HOME, D)) * .24), pt = (t) => {
				const k = 1 + lift * Math.sin(Math.PI * t), p = rot(slerp(HOME, D, t));
				return [
					cx + p[0] * r * k,
					cy - p[1] * r * k,
					p[2] < 0 && Math.hypot(p[0], p[1]) * k < 1
				];
			};
			const line = (end, color, w, dash) => {
				g.beginPath();
				let pen = false;
				for (let i = 0; i <= 80; i++) {
					const p = pt(end * i / 80);
					if (p[2]) {
						pen = false;
						continue;
					}
					pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
					pen = true;
				}
				g.strokeStyle = color;
				g.lineWidth = w;
				g.setLineDash(dash);
				g.stroke();
				g.setLineDash([]);
			};
			g.lineCap = "round";
			line(1, "rgba(255,255,255,.35)", 1.2 * u, [2 * u, 6 * u]);
			line(prog, "#ffc95c", 2.6 * u, []);
			const city = (v, name, right) => {
				const p = rot(v);
				if (p[2] < 0) return;
				const x = cx + p[0] * r, y = cy - p[1] * r;
				g.fillStyle = "rgba(255,201,92,.28)";
				g.beginPath();
				g.arc(x, y, 10 * u, 0, 7);
				g.fill();
				g.fillStyle = "#fff";
				g.beginPath();
				g.arc(x, y, 4 * u, 0, 7);
				g.fill();
				g.font = `600 ${15 * u}px 'Albert Sans Variable', sans-serif`;
				g.textAlign = right ? "left" : "right";
				g.textBaseline = "middle";
				g.lineWidth = 5 * u;
				g.lineJoin = "round";
				g.strokeStyle = "rgba(15,30,77,.85)";
				const tx = x + (right ? 15 : -15) * u;
				g.strokeText(name, tx, y + 13 * u);
				g.fillText(name, tx, y + 13 * u);
			};
			city(HOME, "Dhaka", true);
			city(D, dest.city, false);
			if (prog > .02 && prog < 1) {
				const p = pt(prog), n = pt(Math.max(0, prog - .02));
				if (!p[2]) {
					g.save();
					g.translate(p[0], p[1]);
					g.rotate(Math.atan2(p[1] - n[1], p[0] - n[0]));
					g.scale(u, u);
					g.fillStyle = "#fff";
					g.beginPath();
					g.moveTo(11, 0);
					g.lineTo(-7, 7);
					g.lineTo(-3, 0);
					g.lineTo(-7, -7);
					g.closePath();
					g.fill();
					g.restore();
				}
			}
		}
		function tick(t) {
			raf = 0;
			const k = ease(Math.min(1, (t - start) / 1100));
			if (!drag) view = {
				lon: from.lon + (to.lon - from.lon) * k,
				lat: from.lat + (to.lat - from.lat) * k
			};
			prog = Math.max(0, Math.min(1, (t - start - 350) / 1900));
			draw();
			if (prog < 1 && shown) raf = requestAnimationFrame(tick);
		}
		const kick = () => {
			if (!raf && shown) raf = requestAnimationFrame(tick);
		};
		api.current = (p) => {
			dest = p;
			from = view;
			to = aim(p);
			if (calm) {
				view = to;
				prog = 1;
				draw();
				return;
			}
			start = performance.now();
			prog = 0;
			kick();
		};
		const ro = new ResizeObserver(() => {
			const d = Math.min(2, devicePixelRatio || 1);
			u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
			W = cv.clientWidth;
			H = cv.clientHeight;
			cv.width = W * d;
			cv.height = H * d;
			g.setTransform(d, 0, 0, d, 0, 0);
			draw();
		});
		ro.observe(cv);
		const io = new IntersectionObserver(([x]) => {
			shown = x.isIntersecting;
			if (shown && prog < 1) kick();
		});
		io.observe(cv);
		const clock = setInterval(() => {
			if (shown && !raf) draw();
		}, 6e4);
		const down = (e) => {
			drag = [
				e.clientX,
				e.clientY,
				view
			];
			cv.setPointerCapture(e.pointerId);
			cb.current?.();
		};
		const move = (e) => {
			if (!drag) return;
			const k = 90 / (Math.min(W, H) * .43);
			view = {
				lon: drag[2].lon - (e.clientX - drag[0]) * k * .7,
				lat: Math.max(-60, Math.min(70, drag[2].lat + (e.clientY - drag[1]) * k * .7))
			};
			if (!raf) draw();
		};
		const up = () => {
			if (drag) {
				from = to = view;
				drag = null;
			}
		};
		cv.addEventListener("pointerdown", down);
		cv.addEventListener("pointermove", move);
		cv.addEventListener("pointerup", up);
		cv.addEventListener("pointercancel", up);
		document.fonts?.ready.then(() => !raf && draw());
		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			clearInterval(clock);
			cv.removeEventListener("pointerdown", down);
			cv.removeEventListener("pointermove", move);
			cv.removeEventListener("pointerup", up);
			cv.removeEventListener("pointercancel", up);
		};
	}, []);
	import_react.useEffect(() => {
		api.current?.(place);
	}, [place]);
	return /* @__PURE__ */ import_jsx_runtime.jsx("canvas", {
		ref,
		className: "globe",
		"aria-hidden": "true"
	});
}
// src/Logo.jsx
var L = "M352 334.3A200 200 0 1 0 352 665.7V700H440V300H352ZM240 388A112 112 0 1 1 240 612A112 112 0 1 1 240 388ZM520 116L608 107V334.3A200 200 0 0 1 920 500V700H832V500A112 112 0 0 0 608 500V700H520ZM1000 344H1088V700H1000Z", R = "M84 300C270 6 745 -46 966 112L934 146C735 20 300 62 84 300Z", S = "M1044.0 128.0L1069.2 153.2L1104.8 153.2L1104.8 188.8L1130.0 214.0L1104.8 239.2L1104.8 274.8L1069.2 274.8L1044.0 300.0L1018.8 274.8L983.2 274.8L983.2 239.2L958.0 214.0L983.2 188.8L983.2 153.2L1018.8 153.2Z";
var Ahi = (p) => /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
	...p,
	children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("path", {
			fill: "currentColor",
			fillRule: "evenodd",
			d: L
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("path", {
			className: "lg-r",
			fill: "#f0c063",
			d: R
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("path", {
			className: "lg-s",
			fill: "#f0c063",
			d: S
		})
	]
});
var Mark = () => /* @__PURE__ */ import_jsx_runtime.jsx("svg", {
	className: "mark",
	viewBox: "36 -14 1098 718",
	"aria-hidden": "true",
	children: /* @__PURE__ */ import_jsx_runtime.jsx(Ahi, {})
});
// src/Services.jsx
var CABINS = [
	["Economy", "34K"],
	["Business", "7A"],
	["First", "1A"]
];
var Bars = ({ x, y, h }) => {
	let p = x;
	return [
		3,
		1,
		2,
		4,
		1,
		3,
		1,
		1,
		4,
		2,
		1,
		3,
		2,
		1,
		4,
		1,
		2,
		3,
		1,
		2
	].map((w, i) => {
		const r = /* @__PURE__ */ import_jsx_runtime.jsx("rect", {
			x: p,
			y,
			width: w * 1.25,
			height: h
		}, i);
		p += w * 1.25 + 2;
		return r;
	});
};
function Pass({ place }) {
	const [c, setC] = import_react.useState(1);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "art-wrap",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 520 250",
			role: "img",
			"aria-label": `Sample boarding pass, Dhaka to ${place.city}, ${CABINS[c][0]}`,
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M18 0H362a14 14 0 0 0 28 0H502a18 18 0 0 1 18 18V232a18 18 0 0 1-18 18H390a14 14 0 0 0-28 0H18a18 18 0 0 1-18-18V18A18 18 0 0 1 18 0Z",
					fill: "#fff"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M0 58V18A18 18 0 0 1 18 0H362a14 14 0 0 0 14 14V58Z",
					fill: "#14265c"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M376 58V14A14 14 0 0 0 390 0H502a18 18 0 0 1 18 18V58Z",
					fill: "#14265c"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(Ahi, {
					transform: "translate(24 14) scale(.043)",
					color: "#fff"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("text", {
					x: "84",
					y: "40",
					fill: "#f3dfae",
					fontSize: "16",
					className: "disp",
					children: "AL-HAQQ INTERNATIONAL"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("text", {
					x: "398",
					y: "36",
					fill: "#fff",
					fontSize: "15",
					children: CABINS[c][0]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M376 72V236",
					stroke: "#b9c4e2",
					strokeWidth: "2",
					strokeDasharray: "2 8",
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
					fill: "#0d1a42",
					className: "disp",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("text", {
							x: "26",
							y: "132",
							fontSize: "50",
							children: "DAC"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("text", {
							x: "348",
							y: "132",
							fontSize: "50",
							textAnchor: "end",
							children: place.code
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("text", {
							x: "398",
							y: "112",
							fontSize: "26",
							children: place.code
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
					fill: "#50608c",
					fontSize: "14",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("text", {
							x: "26",
							y: "156",
							children: "Dhaka"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("text", {
							x: "348",
							y: "156",
							textAnchor: "end",
							children: place.city
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("text", {
							x: "26",
							y: "196",
							children: "Passenger"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("text", {
							x: "178",
							y: "196",
							children: "Seat"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("text", {
							x: "398",
							y: "138",
							children: "Seat"
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
					fill: "#0d1a42",
					fontSize: "17",
					fontWeight: "600",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("text", {
							x: "26",
							y: "218",
							children: "Your name"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("text", {
							x: "178",
							y: "218",
							children: CABINS[c][1]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("text", {
							x: "398",
							y: "160",
							children: CABINS[c][1]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M146 116C172 92 206 92 230 116",
					fill: "none",
					stroke: "#c08a1e",
					strokeWidth: "2.5",
					strokeLinecap: "round",
					strokeDasharray: "1 7"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M197 98l-14 6 4-6-4-6z",
					fill: "#c08a1e"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("g", {
					fill: "#0d1a42",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Bars, {
						x: 398,
						y: 182,
						h: 40
					})
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "seg",
			role: "group",
			"aria-label": "Cabin",
			children: CABINS.map((x, i) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				"aria-pressed": i === c,
				onClick: () => setC(i),
				children: x[0]
			}, x[0]))
		})]
	});
}
var Visa = () => /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
	viewBox: "0 0 520 320",
	role: "img",
	"aria-label": "An open passport with entry stamps",
	children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("path", {
			d: "M30 26H250Q260 26 260 38V300Q260 290 246 290H30Q14 290 14 274V42Q14 26 30 26Z",
			fill: "#fff"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("path", {
			d: "M490 26H270Q260 26 260 38V300Q260 290 274 290H490Q506 290 506 274V42Q506 26 490 26Z",
			fill: "#f4f6fc"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
			stroke: "#c9d3ee",
			fill: "none",
			children: [[
				0,
				1,
				2,
				3,
				4,
				5,
				6,
				7
			].map((i) => /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
				cx: "383",
				cy: "158",
				r: 18 + i * 13
			}, i)), [
				0,
				1,
				2,
				3,
				4,
				5
			].map((i) => /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
				cx: "137",
				cy: "158",
				r: 18 + i * 15
			}, i))]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
			transform: "rotate(-11 130 116)",
			fill: "none",
			stroke: "#1f3c96",
			strokeWidth: "3",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					x: "52",
					y: "76",
					width: "156",
					height: "82",
					rx: "10"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					x: "59",
					y: "83",
					width: "142",
					height: "68",
					rx: "6",
					strokeWidth: "1.2"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
					fill: "#1f3c96",
					stroke: "none",
					textAnchor: "middle",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("text", {
						x: "130",
						y: "112",
						fontSize: "21",
						className: "disp",
						children: "Dhaka"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("text", {
						x: "130",
						y: "136",
						fontSize: "14",
						children: "Departure"
					})]
				})
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs(m.g, {
			initial: {
				scale: 1.7,
				opacity: 0,
				rotate: 24
			},
			animate: {
				scale: 1,
				opacity: 1,
				rotate: 12
			},
			transition: {
				delay: .35,
				duration: .28,
				ease: "easeIn"
			},
			style: {
				transformOrigin: "383px 158px",
				transformBox: "view-box"
			},
			fill: "none",
			stroke: "#a87211",
			strokeWidth: "3.5",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "383",
					cy: "158",
					r: "72"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "383",
					cy: "158",
					r: "62",
					strokeWidth: "1.3"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
					fill: "#a87211",
					stroke: "none",
					textAnchor: "middle",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("text", {
						x: "383",
						y: "155",
						fontSize: "21",
						className: "disp",
						children: "Visa ready"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("text", {
						x: "383",
						y: "178",
						fontSize: "13",
						children: "Have a good trip"
					})]
				})
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
			transform: "rotate(5 150 232)",
			fill: "none",
			stroke: "#6b7bb0",
			strokeWidth: "2.4",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M86 210h128l16 22-16 22H86l-16-22z" }), /* @__PURE__ */ import_jsx_runtime.jsx("text", {
				x: "150",
				y: "238",
				fontSize: "16",
				fill: "#6b7bb0",
				stroke: "none",
				textAnchor: "middle",
				children: "File checked"
			})]
		})
	]
});
var Umrah = () => /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
	viewBox: "0 0 520 340",
	role: "img",
	"aria-label": "The Kaaba seen through a mosque arch at dusk",
	children: [
		/* @__PURE__ */ import_jsx_runtime.jsxs("defs", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("clipPath", {
			id: "arch",
			children: /* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M110 340V170C110 96 190 70 260 14C330 70 410 96 410 170V340Z" })
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("linearGradient", {
			id: "dusk",
			x1: "0",
			y1: "0",
			x2: "0",
			y2: "1",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
					offset: "0",
					stopColor: "#1b3485"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
					offset: ".62",
					stopColor: "#6d7fc4"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("stop", {
					offset: "1",
					stopColor: "#f3cf85"
				})
			]
		})] }),
		/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
			clipPath: "url(#arch)",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					width: "520",
					height: "340",
					fill: "url(#dusk)"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M322 92a21 21 0 1 0 14 34 26 26 0 0 1-14-34Z",
					fill: "#fff3d1"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
					fill: "#142660",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M144 300V150l8-26 8 26v150zM360 300V150l8-26 8 26v150z" }),
						/* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M139 176h26v8h-26zM355 176h26v8h-26zM139 222h26v8h-26zM355 222h26v8h-26z" }),
						/* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M110 262h300v80H110z" })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("g", {
					fill: "#f3cf85",
					opacity: ".85",
					children: [
						0,
						1,
						2,
						3,
						4,
						5,
						6,
						7,
						8,
						9
					].map((i) => /* @__PURE__ */ import_jsx_runtime.jsx("path", { d: `M${121 + i * 29} 296v-14q7-11 14 0v14z` }, i))
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M110 306h300v40H110z",
					fill: "#fbf4e2"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M208 316V214l52-12 52 12v102l-52 14z",
					fill: "#0c0f1c"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M260 202v128l52-14V214z",
					fill: "#1a1f33"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M208 238l52-9 52 9v11l-52-9-52 9z",
					fill: "#dfb04e"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M276 324v-50l18 3v42z",
					fill: "#dfb04e"
				})
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("path", {
			d: "M110 340V170C110 96 190 70 260 14C330 70 410 96 410 170V340",
			fill: "none",
			stroke: "#c08a1e",
			strokeWidth: "5"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("path", {
			d: "M94 340V166C94 84 182 58 260-4",
			fill: "none",
			stroke: "#c08a1e",
			strokeWidth: "1.5"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("path", {
			d: "M426 340V166C426 84 338 58 260-4",
			fill: "none",
			stroke: "#c08a1e",
			strokeWidth: "1.5"
		})
	]
});
var ROWS = [
	[
		"Sales team",
		0,
		3,
		"#c08a1e"
	],
	[
		"Engineers",
		1,
		5,
		"#1f3c96"
	],
	[
		"Directors",
		3,
		2,
		"#6f86cf"
	],
	[
		"Visitors",
		4,
		3,
		"#14265c"
	]
];
var Work = () => /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
	viewBox: "0 0 520 320",
	role: "img",
	"aria-label": "A week of company trips on one calendar",
	children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
			width: "520",
			height: "320",
			rx: "18",
			fill: "#fff"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("g", {
			fill: "#50608c",
			fontSize: "14",
			children: [
				"Sun",
				"Mon",
				"Tue",
				"Wed",
				"Thu",
				"Fri",
				"Sat"
			].map((d, i) => /* @__PURE__ */ import_jsx_runtime.jsx("text", {
				x: 148 + i * 53,
				y: "42",
				textAnchor: "middle",
				children: d
			}, d))
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("g", {
			stroke: "#e1e7f6",
			children: [
				0,
				1,
				2,
				3,
				4,
				5,
				6,
				7
			].map((i) => /* @__PURE__ */ import_jsx_runtime.jsx("path", { d: `M${122 + i * 53} 58V296` }, i))
		}),
		ROWS.map(([n, s, l, c], i) => /* @__PURE__ */ import_jsx_runtime.jsxs("g", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("text", {
			x: "22",
			y: 98 + i * 58,
			fontSize: "15",
			fontWeight: "600",
			fill: "#0d1a42",
			children: n
		}), /* @__PURE__ */ import_jsx_runtime.jsx(m.rect, {
			x: 126 + s * 53,
			y: 74 + i * 58,
			height: "38",
			rx: "8",
			fill: c,
			initial: { width: 0 },
			animate: { width: l * 53 - 8 },
			transition: {
				delay: .1 + i * .09,
				duration: .5,
				ease: [
					.2,
					.8,
					.2,
					1
				]
			}
		})] }, n))
	]
});
var ART = {
	air: Pass,
	visa: Visa,
	umrah: Umrah,
	work: Work
};
function Services({ place, plan }) {
	const site = useSite(), LIST = site.services.filter((s) => s.on), [i, setI] = import_react.useState(0);
	if (!LIST.length) return null;
	const Art = ART[LIST[i].id];
	return /* @__PURE__ */ import_jsx_runtime.jsx("section", {
		id: "services",
		className: "services",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "wrap",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", { children: site.text.servicesTitle }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "svc",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "svc-art",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(AnimatePresence, {
						mode: "wait",
						initial: false,
						children: /* @__PURE__ */ import_jsx_runtime.jsx(m.div, {
							className: "svc-in",
							initial: {
								opacity: 0,
								x: 24
							},
							animate: {
								opacity: 1,
								x: 0
							},
							exit: {
								opacity: 0,
								x: -24
							},
							transition: { duration: .22 },
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Art, { place })
						}, i)
					})
				}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "svc-list",
					children: LIST.map((s, k) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
						className: k === i ? "on" : "",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							"aria-expanded": k === i,
							"aria-controls": "svc" + k,
							onClick: () => setI(k),
							children: [s.t, /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "plus",
								"aria-hidden": "true"
							})]
						}) }), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "fold",
							id: "svc" + k,
							inert: k !== i,
							children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: s.d }), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								className: "link",
								onClick: () => plan(s.t),
								children: ["Ask about ", s.id === "umrah" ? s.t : s.t[0].toLowerCase() + s.t.slice(1)]
							})] })
						})]
					}, s.id))
				})]
			})]
		})
	});
}
// src/currencies.json
var currencies_default = [
	[
		"AFN",
		"Afghan Afghani",
		"Afghanistan"
	],
	[
		"ALL",
		"Albanian Lek",
		"Albania"
	],
	[
		"DZD",
		"Algerian Dinar",
		"Algeria"
	],
	[
		"AOA",
		"Angolan Kwanza",
		"Angola"
	],
	[
		"ARS",
		"Argentine Peso",
		"Argentina"
	],
	[
		"AMD",
		"Armenian Dram",
		"Armenia"
	],
	[
		"AWG",
		"Aruban Florin",
		"Aruba"
	],
	[
		"AUD",
		"Australian Dollar",
		"Australia, Christmas Island, Cocos (Keeling) Islands, Heard & McDonald Islands, Kiribati, Nauru, Norfolk Island, Tuvalu"
	],
	[
		"AZN",
		"Azerbaijani Manat",
		"Azerbaijan"
	],
	[
		"BSD",
		"Bahamian Dollar",
		"Bahamas"
	],
	[
		"BHD",
		"Bahraini Dinar",
		"Bahrain"
	],
	[
		"BDT",
		"Bangladeshi Taka",
		"Bangladesh"
	],
	[
		"BBD",
		"Barbadian Dollar",
		"Barbados"
	],
	[
		"BYN",
		"Belarusian Ruble",
		"Belarus"
	],
	[
		"BZD",
		"Belize Dollar",
		"Belize"
	],
	[
		"BMD",
		"Bermudan Dollar",
		"Bermuda"
	],
	[
		"BTN",
		"Bhutanese Ngultrum",
		"Bhutan"
	],
	[
		"BOB",
		"Bolivian Boliviano",
		"Bolivia"
	],
	[
		"BAM",
		"Bosnia-Herzegovina Convertible Mark",
		"Bosnia & Herzegovina"
	],
	[
		"BWP",
		"Botswanan Pula",
		"Botswana"
	],
	[
		"BRL",
		"Brazilian Real",
		"Brazil"
	],
	[
		"GBP",
		"British Pound",
		"United Kingdom, Guernsey, Isle of Man, Jersey"
	],
	[
		"BND",
		"Brunei Dollar",
		"Brunei"
	],
	[
		"BIF",
		"Burundian Franc",
		"Burundi"
	],
	[
		"KHR",
		"Cambodian Riel",
		"Cambodia"
	],
	[
		"CAD",
		"Canadian Dollar",
		"Canada"
	],
	[
		"CVE",
		"Cape Verdean Escudo",
		"Cape Verde"
	],
	[
		"XCG",
		"Caribbean guilder",
		"Curaçao, Sint Maarten"
	],
	[
		"KYD",
		"Cayman Islands Dollar",
		"Cayman Islands"
	],
	[
		"XAF",
		"Central African CFA Franc",
		"Cameroon, Central African Republic, Chad, Congo - Brazzaville, Equatorial Guinea, Gabon"
	],
	[
		"XPF",
		"CFP Franc",
		"French Polynesia, New Caledonia, Wallis & Futuna"
	],
	[
		"CLP",
		"Chilean Peso",
		"Chile"
	],
	[
		"CNY",
		"Chinese Yuan",
		"China"
	],
	[
		"COP",
		"Colombian Peso",
		"Colombia"
	],
	[
		"KMF",
		"Comorian Franc",
		"Comoros"
	],
	[
		"CDF",
		"Congolese Franc",
		"Congo - Kinshasa"
	],
	[
		"CRC",
		"Costa Rican Colón",
		"Costa Rica"
	],
	[
		"CUP",
		"Cuban Peso",
		"Cuba"
	],
	[
		"CZK",
		"Czech Koruna",
		"Czechia"
	],
	[
		"DKK",
		"Danish Krone",
		"Denmark, Faroe Islands, Greenland"
	],
	[
		"DJF",
		"Djiboutian Franc",
		"Djibouti"
	],
	[
		"DOP",
		"Dominican Peso",
		"Dominican Republic"
	],
	[
		"XCD",
		"East Caribbean Dollar",
		"Anguilla, Antigua & Barbuda, Dominica, Grenada, Montserrat, St. Kitts & Nevis, St. Lucia, St. Vincent & Grenadines"
	],
	[
		"EGP",
		"Egyptian Pound",
		"Egypt"
	],
	[
		"ERN",
		"Eritrean Nakfa",
		"Eritrea"
	],
	[
		"ETB",
		"Ethiopian Birr",
		"Ethiopia"
	],
	[
		"EUR",
		"Euro",
		"Germany, Andorra, Austria, Belgium, Bulgaria, Croatia, Cyprus, Estonia, Finland, France, French Guiana, French Southern Territories, Greece, Guadeloupe, Ireland, Italy, Kosovo, Latvia, Lithuania, Luxembourg, Malta, Martinique, Mayotte, Monaco, Montenegro, Netherlands, Portugal, Réunion, San Marino, Slovakia, Slovenia, Spain, St. Barthélemy, St. Martin, St. Pierre & Miquelon, Vatican City, Åland Islands"
	],
	[
		"FKP",
		"Falkland Islands Pound",
		"Falkland Islands, South Georgia & South Sandwich Islands"
	],
	[
		"FJD",
		"Fijian Dollar",
		"Fiji"
	],
	[
		"GMD",
		"Gambian Dalasi",
		"Gambia"
	],
	[
		"GEL",
		"Georgian Lari",
		"Georgia"
	],
	[
		"GHS",
		"Ghanaian Cedi",
		"Ghana"
	],
	[
		"GIP",
		"Gibraltar Pound",
		"Gibraltar"
	],
	[
		"GTQ",
		"Guatemalan Quetzal",
		"Guatemala"
	],
	[
		"GNF",
		"Guinean Franc",
		"Guinea"
	],
	[
		"GYD",
		"Guyanaese Dollar",
		"Guyana"
	],
	[
		"HTG",
		"Haitian Gourde",
		"Haiti"
	],
	[
		"HNL",
		"Honduran Lempira",
		"Honduras"
	],
	[
		"HKD",
		"Hong Kong Dollar",
		"Hong Kong SAR China"
	],
	[
		"HUF",
		"Hungarian Forint",
		"Hungary"
	],
	[
		"ISK",
		"Icelandic Króna",
		"Iceland"
	],
	[
		"INR",
		"Indian Rupee",
		"India"
	],
	[
		"IDR",
		"Indonesian Rupiah",
		"Indonesia"
	],
	[
		"IRR",
		"Iranian Rial",
		"Iran"
	],
	[
		"IQD",
		"Iraqi Dinar",
		"Iraq"
	],
	[
		"ILS",
		"Israeli New Shekel",
		"Israel, Palestinian Territories"
	],
	[
		"JMD",
		"Jamaican Dollar",
		"Jamaica"
	],
	[
		"JPY",
		"Japanese Yen",
		"Japan"
	],
	[
		"JOD",
		"Jordanian Dinar",
		"Jordan"
	],
	[
		"KZT",
		"Kazakhstani Tenge",
		"Kazakhstan"
	],
	[
		"KES",
		"Kenyan Shilling",
		"Kenya"
	],
	[
		"KWD",
		"Kuwaiti Dinar",
		"Kuwait"
	],
	[
		"KGS",
		"Kyrgyz Som",
		"Kyrgyzstan"
	],
	[
		"LAK",
		"Laotian Kip",
		"Laos"
	],
	[
		"LBP",
		"Lebanese Pound",
		"Lebanon"
	],
	[
		"LSL",
		"Lesotho Loti",
		"Lesotho"
	],
	[
		"LRD",
		"Liberian Dollar",
		"Liberia"
	],
	[
		"LYD",
		"Libyan Dinar",
		"Libya"
	],
	[
		"MOP",
		"Macanese Pataca",
		"Macao SAR China"
	],
	[
		"MKD",
		"Macedonian Denar",
		"North Macedonia"
	],
	[
		"MGA",
		"Malagasy Ariary",
		"Madagascar"
	],
	[
		"MWK",
		"Malawian Kwacha",
		"Malawi"
	],
	[
		"MYR",
		"Malaysian Ringgit",
		"Malaysia"
	],
	[
		"MVR",
		"Maldivian Rufiyaa",
		"Maldives"
	],
	[
		"MRU",
		"Mauritanian Ouguiya",
		"Mauritania"
	],
	[
		"MUR",
		"Mauritian Rupee",
		"Mauritius"
	],
	[
		"MXN",
		"Mexican Peso",
		"Mexico"
	],
	[
		"MDL",
		"Moldovan Leu",
		"Moldova"
	],
	[
		"MNT",
		"Mongolian Tugrik",
		"Mongolia"
	],
	[
		"MAD",
		"Moroccan Dirham",
		"Morocco, Western Sahara"
	],
	[
		"MZN",
		"Mozambican Metical",
		"Mozambique"
	],
	[
		"MMK",
		"Myanmar Kyat",
		"Myanmar (Burma)"
	],
	[
		"NAD",
		"Namibian Dollar",
		"Namibia"
	],
	[
		"NPR",
		"Nepalese Rupee",
		"Nepal"
	],
	[
		"ANG",
		"Netherlands Antillean Guilder",
		"Curaçao"
	],
	[
		"TWD",
		"New Taiwan Dollar",
		"Taiwan"
	],
	[
		"NZD",
		"New Zealand Dollar",
		"New Zealand, Cook Islands, Niue, Pitcairn Islands, Tokelau"
	],
	[
		"NIO",
		"Nicaraguan Córdoba",
		"Nicaragua"
	],
	[
		"NGN",
		"Nigerian Naira",
		"Nigeria"
	],
	[
		"KPW",
		"North Korean Won",
		"North Korea"
	],
	[
		"NOK",
		"Norwegian Krone",
		"Norway, Bouvet Island, Svalbard & Jan Mayen"
	],
	[
		"OMR",
		"Omani Rial",
		"Oman"
	],
	[
		"PKR",
		"Pakistani Rupee",
		"Pakistan"
	],
	[
		"PAB",
		"Panamanian Balboa",
		"Panama"
	],
	[
		"PGK",
		"Papua New Guinean Kina",
		"Papua New Guinea"
	],
	[
		"PYG",
		"Paraguayan Guarani",
		"Paraguay"
	],
	[
		"PEN",
		"Peruvian Sol",
		"Peru"
	],
	[
		"PHP",
		"Philippine Peso",
		"Philippines"
	],
	[
		"PLN",
		"Polish Zloty",
		"Poland"
	],
	[
		"QAR",
		"Qatari Riyal",
		"Qatar"
	],
	[
		"RON",
		"Romanian Leu",
		"Romania"
	],
	[
		"RUB",
		"Russian Ruble",
		"Russia"
	],
	[
		"RWF",
		"Rwandan Franc",
		"Rwanda"
	],
	[
		"WST",
		"Samoan Tala",
		"Samoa"
	],
	[
		"STN",
		"São Tomé & Príncipe Dobra",
		"São Tomé & Príncipe"
	],
	[
		"SAR",
		"Saudi Riyal",
		"Saudi Arabia"
	],
	[
		"RSD",
		"Serbian Dinar",
		"Serbia"
	],
	[
		"SCR",
		"Seychellois Rupee",
		"Seychelles"
	],
	[
		"SLE",
		"Sierra Leonean Leone",
		"Sierra Leone"
	],
	[
		"SGD",
		"Singapore Dollar",
		"Singapore"
	],
	[
		"SBD",
		"Solomon Islands Dollar",
		"Solomon Islands"
	],
	[
		"SOS",
		"Somali Shilling",
		"Somalia"
	],
	[
		"ZAR",
		"South African Rand",
		"South Africa"
	],
	[
		"KRW",
		"South Korean Won",
		"South Korea"
	],
	[
		"SSP",
		"South Sudanese Pound",
		"South Sudan"
	],
	[
		"LKR",
		"Sri Lankan Rupee",
		"Sri Lanka"
	],
	[
		"SHP",
		"St. Helena Pound",
		"St. Helena"
	],
	[
		"SDG",
		"Sudanese Pound",
		"Sudan"
	],
	[
		"SRD",
		"Surinamese Dollar",
		"Suriname"
	],
	[
		"SZL",
		"Swazi Lilangeni",
		"Eswatini"
	],
	[
		"SEK",
		"Swedish Krona",
		"Sweden"
	],
	[
		"CHF",
		"Swiss Franc",
		"Switzerland, Liechtenstein"
	],
	[
		"SYP",
		"Syrian Pound",
		"Syria"
	],
	[
		"TJS",
		"Tajikistani Somoni",
		"Tajikistan"
	],
	[
		"TZS",
		"Tanzanian Shilling",
		"Tanzania"
	],
	[
		"THB",
		"Thai Baht",
		"Thailand"
	],
	[
		"TOP",
		"Tongan Paʻanga",
		"Tonga"
	],
	[
		"TTD",
		"Trinidad & Tobago Dollar",
		"Trinidad & Tobago"
	],
	[
		"TND",
		"Tunisian Dinar",
		"Tunisia"
	],
	[
		"TRY",
		"Turkish Lira",
		"Turkey"
	],
	[
		"TMT",
		"Turkmenistani Manat",
		"Turkmenistan"
	],
	[
		"UGX",
		"Ugandan Shilling",
		"Uganda"
	],
	[
		"UAH",
		"Ukrainian Hryvnia",
		"Ukraine"
	],
	[
		"AED",
		"United Arab Emirates Dirham",
		"United Arab Emirates"
	],
	[
		"UYU",
		"Uruguayan Peso",
		"Uruguay"
	],
	[
		"USD",
		"US Dollar",
		"United States, American Samoa, Antarctica, British Indian Ocean Territory, British Virgin Islands, Caribbean Netherlands, Ecuador, El Salvador, Guam, Marshall Islands, Micronesia, Northern Mariana Islands, Palau, Puerto Rico, Timor-Leste, Turks & Caicos Islands, U.S. Outlying Islands, U.S. Virgin Islands"
	],
	[
		"UZS",
		"Uzbekistani Som",
		"Uzbekistan"
	],
	[
		"VUV",
		"Vanuatu Vatu",
		"Vanuatu"
	],
	[
		"VES",
		"Venezuelan Bolívar",
		"Venezuela"
	],
	[
		"VND",
		"Vietnamese Dong",
		"Vietnam"
	],
	[
		"XOF",
		"West African CFA Franc",
		"Benin, Burkina Faso, Côte d’Ivoire, Guinea-Bissau, Mali, Niger, Senegal, Togo"
	],
	[
		"YER",
		"Yemeni Rial",
		"Yemen"
	],
	[
		"ZMW",
		"Zambian Kwacha",
		"Zambia"
	],
	[
		"ZWG",
		"Zimbabwean Gold",
		"Zimbabwe"
	]
];
// src/money.js
var ALSO = {
	SAR: "ksa|jeddah|makkah|madinah",
	AED: "uae|dubai|abu dhabi",
	GBP: "uk|england|london",
	USD: "usa|america",
	MYR: "kuala lumpur",
	QAR: "doha",
	EUR: "europe"
};
var CUR = currencies_default.map(([code, name, where]) => ({
	code,
	name,
	where,
	key: `${name}|${where.replace(/, /g, "|")}|${ALSO[code] || ""}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
}));
var cur = (c) => CUR.find((x) => x.code === c);
var TOP$1 = [
	"BDT",
	"USD",
	"SAR",
	"AED",
	"QAR",
	"KWD",
	"OMR",
	"BHD",
	"MYR",
	"SGD",
	"GBP",
	"EUR",
	"INR"
];
var ZONE = {
	Riyadh: "SAR",
	Dubai: "AED",
	Qatar: "QAR",
	Kuwait: "KWD",
	Muscat: "OMR",
	Bahrain: "BHD",
	Kuala_Lumpur: "MYR",
	Kuching: "MYR",
	Singapore: "SGD",
	London: "GBP",
	Kolkata: "INR",
	Calcutta: "INR",
	Karachi: "PKR",
	Kathmandu: "NPR",
	Colombo: "LKR",
	Male: "MVR",
	Maldives: "MVR",
	Bangkok: "THB",
	Jakarta: "IDR",
	Tokyo: "JPY",
	Seoul: "KRW",
	Shanghai: "CNY",
	Hong_Kong: "HKD",
	Istanbul: "TRY",
	Amman: "JOD",
	Beirut: "LBP",
	Baghdad: "IQD",
	Brunei: "BND",
	Sydney: "AUD",
	Melbourne: "AUD",
	Brisbane: "AUD",
	Perth: "AUD",
	Toronto: "CAD",
	Vancouver: "CAD",
	Edmonton: "CAD",
	New_York: "USD",
	Chicago: "USD",
	Los_Angeles: "USD",
	Denver: "USD",
	Rome: "EUR",
	Paris: "EUR",
	Berlin: "EUR",
	Madrid: "EUR",
	Athens: "EUR",
	Lisbon: "EUR",
	Vienna: "EUR",
	Brussels: "EUR",
	Amsterdam: "EUR",
	Dublin: "EUR",
	Helsinki: "EUR",
	Zurich: "CHF",
	Stockholm: "SEK",
	Oslo: "NOK",
	Copenhagen: "DKK",
	Warsaw: "PLN",
	Bucharest: "RON",
	Johannesburg: "ZAR",
	Cairo: "EGP"
};
function firstCur() {
	try {
		const s = localStorage.getItem("cur");
		if (cur(s)) return s;
	} catch {}
	return ZONE[Intl.DateTimeFormat().resolvedOptions().timeZone?.split("/").pop()] || "BDT";
}
var keepCur = (c) => {
	try {
		localStorage.setItem("cur", c);
	} catch {}
};
var loadRates = () => fetch("/api/rates").then((r) => r.json()).then((j) => j.ok ? j : null).catch(() => null);
var loc = (c) => c === "BDT" || c === "INR" ? "en-IN" : "en-US", sign = (c, n) => c === "BDT" ? "৳" + n : c === "USD" ? "$" + n : `${c} ${n}`;
function fare(usd, c, rates) {
	const r = c === "USD" ? 1 : rates?.[c];
	if (!r) return "";
	const v = usd * r, step = c === "USD" ? 1 : v > 2e4 ? 100 : v > 2e3 ? 10 : 1;
	return sign(c, (Math.round(v / step) * step).toLocaleString(loc(c)));
}
function exact(v, c) {
	if (!isFinite(v)) return "–";
	return sign(c, v.toLocaleString(loc(c), v && Math.abs(v) < 1 ? { maximumSignificantDigits: 4 } : {
		minimumFractionDigits: v % 1 ? 2 : 0,
		maximumFractionDigits: 2
	}));
}
// src/Flights.jsx
var data = null, wait = null;
var load = () => wait ||= fetch("/airports.json").then((r) => {
	if (!r.ok) throw 0;
	return r.json();
}).then((j) => data = j.a.map(([code, city, name, cc, more]) => ({
	code,
	city,
	name,
	country: j.c[cc] || cc,
	key: plain$1(`${city}|${name}|${j.c[cc]}|${more || ""}`)
}))).catch(() => {
	wait = null;
	return [];
});
var plain$1 = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
var TOP = [
	"DAC",
	"CGP",
	"ZYL",
	"DXB",
	"JED",
	"MED",
	"RUH",
	"DOH",
	"KUL",
	"SIN",
	"BKK",
	"LHR"
], byCode = (c) => data?.find((a) => a.code === c);
function match(t) {
	const q = plain$1(t.trim());
	if (!q) return TOP.map(byCode).filter(Boolean);
	const s = [];
	for (const [i, a] of data.entries()) {
		const c = a.code.toLowerCase(), n = c === q ? 0 : a.key.startsWith(q) ? 1 : c.startsWith(q) && q.length > 1 ? 2 : a.key.includes("|" + q) ? 3 : a.key.includes(" " + q) ? 4 : q.length > 2 && a.key.includes(q) ? 5 : -1;
		if (n >= 0) s.push([n * 1e5 + i, a]);
	}
	return s.sort((x, y) => x[0] - y[0]).slice(0, 30).map((x) => x[1]);
}
function Airport({ label, value, set, bad }) {
	const id = import_react.useId(), [t, setT] = import_react.useState(null), [i, setI] = import_react.useState(0), [ready, setReady] = import_react.useState(!!data), list = t !== null && ready ? match(t) : [], ul = import_react.useRef(null);
	const open = async (e) => {
		setT("");
		setI(0);
		e.target.select();
		if (!data) await load();
		setReady(!!data);
	}, pick = (a) => {
		if (a) set(a);
		setT(null);
	};
	import_react.useEffect(() => {
		ul.current?.children[i]?.scrollIntoView({ block: "nearest" });
	}, [i]);
	const key = (e) => {
		if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			e.preventDefault();
			if (t === null) return setT("");
			setI((x) => Math.max(0, Math.min(list.length - 1, x + (e.key === "ArrowDown" ? 1 : -1))));
		} else if (e.key === "Enter" && t !== null) {
			e.preventDefault();
			pick(list[i]);
		} else if (e.key === "Escape" && t !== null) {
			e.preventDefault();
			setT(null);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "field air" + (bad ? " bad" : ""),
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("label", {
				htmlFor: id,
				children: label
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				id,
				role: "combobox",
				"aria-expanded": t !== null,
				"aria-controls": id + "l",
				"aria-autocomplete": "list",
				"aria-activedescendant": t !== null && list[i] ? id + list[i].code : void 0,
				"aria-invalid": bad || void 0,
				autoComplete: "off",
				spellCheck: "false",
				placeholder: t !== null && value ? value.city : "City, country or airport",
				value: t !== null ? t : value ? `${value.city} (${value.code})` : "",
				onFocus: open,
				onClick: (e) => t === null && open(e),
				onChange: (e) => {
					setT(e.target.value);
					setI(0);
				},
				onKeyDown: key,
				onBlur: () => {
					if (t?.trim() && list.length && (list[0].code.toLowerCase() === t.trim().toLowerCase() || list.length === 1)) set(list[0]);
					setT(null);
				}
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "sub",
				children: value ? `${value.name}, ${value.country}` : "\xA0"
			}),
			t !== null && /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
				className: "drop",
				id: id + "l",
				role: "listbox",
				"aria-label": label,
				ref: ul,
				children: !ready ? /* @__PURE__ */ import_jsx_runtime.jsx("li", {
					className: "none",
					children: "Loading airports…"
				}) : !list.length ? /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
					className: "none",
					children: [
						"No airport matches “",
						t,
						"”. Try the city or country."
					]
				}) : list.map((a, k) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
					id: id + a.code,
					role: "option",
					"aria-selected": k === i,
					onPointerDown: (e) => e.preventDefault(),
					onClick: (e) => {
						pick(a);
						e.currentTarget.closest(".field").querySelector("input").blur();
					},
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: a.city }),
						", ",
						a.country,
						/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: a.name })
					] }), /* @__PURE__ */ import_jsx_runtime.jsx("i", { children: a.code })]
				}, a.code))
			})
		]
	});
}
var CABIN = [
	"",
	"Economy",
	"Premium economy",
	"Business",
	"First"
], many = (n, a, b) => `${n} ${n === 1 ? a : b}`;
var people = (q) => [
	many(q.adults, "adult", "adults"),
	q.children && many(q.children, "child", "children"),
	q.infants && many(q.infants, "infant", "infants")
].filter(Boolean).join(", ");
var iso = (n) => {
	const d = /* @__PURE__ */ new Date();
	d.setDate(d.getDate() + n);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
var date = (s) => (/* @__PURE__ */ new Date(s + "T12:00:00")).toLocaleDateString("en-GB", {
	weekday: "short",
	day: "numeric",
	month: "short"
}), hm = (m) => m ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : "";
var time = (s) => {
	const [h, m] = (s || "").slice(-5).split(":");
	return `${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`;
}, plus = (a, b) => Math.round((Date.parse(b?.slice(0, 10)) - Date.parse(a?.slice(0, 10))) / 864e5) || 0;
var Money = ({ v, m }) => {
	const a = fare(v, m.cur, m.rates), b = m.cur === "USD" ? fare(v, "BDT", m.rates) : fare(v, "USD");
	return a ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: a }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: b })] }) : /* @__PURE__ */ import_jsx_runtime.jsx("b", { children: fare(v, "USD") });
};
var cost = (v, m) => [...new Set([
	fare(v, m.cur, m.rates),
	fare(v, "BDT", m.rates),
	fare(v, "USD")
].filter(Boolean))].join(", ");
var Stop = (n) => n ? many(n, "stop", "stops") : "Direct";
function People({ q, put }) {
	const [open, setOpen] = import_react.useState(false), box = import_react.useRef(null);
	import_react.useEffect(() => {
		if (!open) return;
		const f = (e) => {
			if (e.key === "Escape") e.preventDefault();
			if (e.key === "Escape" || e.type === "pointerdown" && !box.current.contains(e.target)) setOpen(false);
		};
		addEventListener("pointerdown", f);
		addEventListener("keydown", f);
		return () => {
			removeEventListener("pointerdown", f);
			removeEventListener("keydown", f);
		};
	}, [open]);
	const total = q.adults + q.children + q.infants, row = (k, t, s, min, max) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "step",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [t, /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: s })] }),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				"aria-label": `Fewer ${t.toLowerCase()}`,
				disabled: q[k] <= min,
				onClick: () => put({
					[k]: q[k] - 1,
					...k === "adults" && q.infants > q.adults - 1 ? { infants: q.adults - 1 } : {}
				}),
				children: "−"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("output", { children: q[k] }),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				"aria-label": `More ${t.toLowerCase()}`,
				disabled: q[k] >= max || total >= 9,
				onClick: () => put({ [k]: q[k] + 1 }),
				children: "+"
			})
		]
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "field ppl",
		ref: box,
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "lab",
				id: "pl",
				children: "Travellers and cabin"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				className: "box",
				"aria-expanded": open,
				"aria-labelledby": "pl pv",
				onClick: () => setOpen(!open),
				children: /* @__PURE__ */ import_jsx_runtime.jsx("span", {
					id: "pv",
					children: people(q)
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "sub",
				children: CABIN[q.cabin]
			}),
			open && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "drop pop",
				children: [
					row("adults", "Adults", "12 and over", 1, 9),
					row("children", "Children", "2 to 11", 0, 8),
					row("infants", "Infants", "Under 2, on lap", 0, q.adults),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "cab",
						role: "group",
						"aria-label": "Cabin",
						children: CABIN.slice(1).map((c, k) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							"aria-pressed": q.cabin === k + 1,
							onClick: () => put({ cabin: k + 1 }),
							children: c
						}, c))
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						className: "btn blue small",
						onClick: () => setOpen(false),
						children: "Done"
					})
				]
			})
		]
	});
}
function Fare({ f, m, ask, chat, tag }) {
	const [open, setOpen] = import_react.useState(false), a = f.legs[0], z = f.legs.at(-1), names = [...new Set(f.legs.map((l) => l.airline))], d = plus(a.dep, z.arr);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
		className: "fare",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "fare-m",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "al",
					children: [
						tag && /* @__PURE__ */ import_jsx_runtime.jsx("em", {
							className: "tag",
							children: tag
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: names.join(" and ") }),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: f.legs.map((l) => l.no).join(", ") })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "tm",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: time(a.dep) }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: a.from })] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "ln",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: hm(f.min) }),
								/* @__PURE__ */ import_jsx_runtime.jsx("i", { children: f.stops.map((s, k) => /* @__PURE__ */ import_jsx_runtime.jsx("u", {}, k)) }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [Stop(f.stops.length), f.stops.length ? ` in ${f.stops.map((s) => s.at).join(", ")}` : ""] })
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [time(z.arr), d > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("sup", { children: ["+", d] })] }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: z.to })] })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "pr",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Money, {
						v: f.price,
						m
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "go",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						className: "btn blue small",
						onClick: () => ask(f),
						children: "Ask for this fare"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("a", {
						className: "link",
						href: chat(f),
						target: "_blank",
						rel: "noopener",
						children: "WhatsApp"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						className: "link",
						"aria-expanded": open,
						onClick: () => setOpen(!open),
						children: open ? "Hide details" : "Details"
					})] })]
				})
			]
		}), open && /* @__PURE__ */ import_jsx_runtime.jsx("ol", {
			className: "legs",
			children: f.legs.map((l, k) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [
					time(l.dep),
					" ",
					l.fromName,
					" (",
					l.from,
					")"
				] }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
					l.airline,
					" ",
					l.no,
					", ",
					hm(l.min),
					l.plane ? `, ${l.plane}` : ""
				] }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [
					time(l.arr),
					" ",
					l.toName,
					" (",
					l.to,
					")"
				] }),
				f.stops[k] && /* @__PURE__ */ import_jsx_runtime.jsxs("em", { children: [
					hm(f.stops[k].min),
					" between flights in ",
					f.stops[k].name,
					f.stops[k].night ? ", overnight" : ""
				] })
			] }, k))
		})]
	});
}
function Flights({ open, want, onClose, plan, data, money, setMoney }) {
	const dlg = import_react.useRef(null), { contact } = useSite();
	import_react.useEffect(() => {
		const d = dlg.current;
		if (open && !d.open) {
			d.showModal();
			load();
			document.documentElement.classList.add("lock");
		}
		if (!open && d.open) d.close();
		if (!open) document.documentElement.classList.remove("lock");
	}, [open]);
	const [q, setQ] = import_react.useState({
		from: {
			code: "DAC",
			city: "Dhaka",
			name: "Hazrat Shahjalal International",
			country: "Bangladesh"
		},
		to: null,
		out: "",
		back: "",
		round: false,
		adults: 1,
		children: 0,
		infants: 0,
		cabin: 1
	});
	const [st, setSt] = import_react.useState({ s: "idle" }), [bad, setBad] = import_react.useState(false), [sort, setSort] = import_react.useState("best"), [direct, setDirect] = import_react.useState(false), [line, setLine] = import_react.useState(""), [min, setMin] = import_react.useState(""), res = import_react.useRef(null), run = import_react.useRef(0);
	const put = (p) => {
		setQ((x) => ({
			...x,
			...p
		}));
		setBad(false);
	};
	import_react.useEffect(() => {
		setMin(iso(0));
		put({
			out: iso(21),
			back: iso(28)
		});
	}, []);
	import_react.useEffect(() => {
		if (want) load().then(() => {
			const a = byCode(want.code);
			if (a) put({ to: a });
		});
	}, [want]);
	const text = (x, extra) => `${x.round ? "Round trip" : "One way"}: ${x.from.city} (${x.from.code}) to ${x.to.city} (${x.to.code})\nLeaving ${date(x.out)} ${x.out.slice(0, 4)}${x.round ? `, returning ${date(x.back)} ${x.back.slice(0, 4)}` : ""}\n${people(x)}, ${CABIN[x.cabin].toLowerCase()}${extra ? "\n" + extra : ""}`;
	const send = (x, extra) => plan(`Flight ${x.from.code} to ${x.to.code}`, text(x, extra));
	async function go(e) {
		e.preventDefault();
		if (!q.from || !q.to || q.from.code === q.to.code || !q.out || q.round && (!q.back || q.back < q.out)) return setBad(true);
		const n = ++run.current, at = { ...q };
		setSt({
			s: "busy",
			q: at
		});
		setDirect(false);
		setLine("");
		setSort("best");
		const show = () => setTimeout(() => res.current?.scrollIntoView({ block: "start" }), 60);
		show();
		try {
			const j = await (await fetch("/api/flights", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					from: q.from.code,
					to: q.to.code,
					out: q.out,
					back: q.round ? q.back : "",
					adults: q.adults,
					children: q.children,
					infants: q.infants,
					cabin: q.cabin
				})
			})).json();
			if (n === run.current) {
				setSt(j.ok ? {
					s: "ok",
					q: at,
					...j
				} : {
					s: "no",
					why: j.why,
					q: at
				});
				show();
			}
		} catch {
			if (n === run.current) setSt({
				s: "no",
				why: "down",
				q: at
			});
		}
	}
	const m = {
		cur: money,
		rates: data?.rates || st.bdt ? {
			...data?.rates,
			...st.bdt && { BDT: st.bdt }
		} : null
	}, has = (c) => c === "USD" || m.rates?.[c];
	const x = st.q, live = st.mode === "live", len = (f) => live ? f.stops.length : f.stops;
	let list = st.s === "ok" ? st.list.filter((f) => (!direct || !len(f)) && (!line || !live || f.legs.some((l) => l.airline === line))) : [];
	if (sort === "price" || !live) list = [...list].sort((a, b) => a.price - b.price);
	else if (sort === "time") list = [...list].sort((a, b) => a.min - b.min);
	const lines = live ? [...new Set(st.list.flatMap((f) => f.legs.map((l) => l.airline)))].sort() : [], low = live ? Math.min(...st.list.map((f) => f.price)) : 0, quick = live ? Math.min(...st.list.map((f) => f.min)) : 0;
	const tag = (f) => [f.price === low && "Lowest price", f.min === quick && "Fastest"].filter(Boolean).join(", ");
	const about = (f) => live ? `${f.legs.map((l) => `${l.no} ${l.from} ${time(l.dep)} to ${l.to} ${time(l.arr)}`).join("; ")}\nGuide price seen: ${cost(f.price, m)}` : `${f.code} ${f.no || ""} on ${date(f.out)}\nGuide price seen: ${cost(f.price, m)}`, ask = (f) => send(x, about(f)), chat = (f) => wa(contact, "Assalamu Alaikum, please confirm this fare.\n" + text(x, about(f)));
	const same = bad && q.from && q.to && q.from.code === q.to.code;
	return /* @__PURE__ */ import_jsx_runtime.jsx("dialog", {
		ref: dlg,
		className: "flights",
		"aria-labelledby": "fh",
		onCancel: (e) => {
			e.preventDefault();
			onClose();
		},
		onClick: (e) => {
			if (e.target === dlg.current) onClose();
		},
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "win",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "win-h",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					id: "fh",
					children: "Search flights"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					className: "burger x",
					"aria-label": "Close flight search",
					onClick: onClose,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("i", {}), /* @__PURE__ */ import_jsx_runtime.jsx("i", {})]
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "win-b",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "fly",
					onSubmit: go,
					noValidate: true,
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "seg trip",
							role: "group",
							"aria-label": "Trip type",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								"aria-pressed": !q.round,
								onClick: () => put({ round: false }),
								children: "One way"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								"aria-pressed": q.round,
								onClick: () => put({
									round: true,
									back: q.back < q.out ? q.out : q.back
								}),
								children: "Round trip"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "row",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Airport, {
									label: "From",
									value: q.from,
									set: (a) => put({ from: a }),
									bad: bad && !q.from
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: "swap",
									"aria-label": "Swap from and to",
									onClick: () => put({
										from: q.to,
										to: q.from
									}),
									children: /* @__PURE__ */ import_jsx_runtime.jsx("svg", {
										width: "1.25rem",
										height: "1.25rem",
										viewBox: "0 0 24 24",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "2",
										strokeLinecap: "round",
										strokeLinejoin: "round",
										"aria-hidden": "true",
										children: /* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4" })
									})
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Airport, {
									label: "To",
									value: q.to,
									set: (a) => put({ to: a }),
									bad: bad && (!q.to || same)
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "row b",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "field",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("label", {
											htmlFor: "fo",
											children: "Leaving"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											id: "fo",
											type: "date",
											min,
											value: q.out,
											onChange: (e) => put({
												out: e.target.value,
												...q.back < e.target.value ? { back: e.target.value } : {}
											})
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "sub",
											children: q.out ? date(q.out) : "\xA0"
										})
									]
								}),
								q.round && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "field",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("label", {
											htmlFor: "fb",
											children: "Returning"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											id: "fb",
											type: "date",
											min: q.out || min,
											value: q.back,
											onChange: (e) => put({ back: e.target.value })
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "sub",
											children: q.back ? date(q.back) : "\xA0"
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(People, {
									q,
									put
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									className: "btn gold find",
									disabled: st.s === "busy",
									children: st.s === "busy" ? "Searching…" : "Search flights"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "note fail",
							role: "alert",
							children: bad && (same ? "From and To are the same airport. Change one of them." : !q.to ? "Choose where you are flying to." : !q.from ? "Choose where you are flying from." : "Check the dates. The return must be on or after the day you leave.")
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "res",
					ref: res,
					"aria-live": "polite",
					children: [
						st.s === "busy" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "load",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
								"Looking for flights from ",
								x.from.city,
								" to ",
								x.to.city,
								". This can take up to 30 seconds."
							] }), /* @__PURE__ */ import_jsx_runtime.jsx("i", {})]
						}),
						st.s === "no" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "ask",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("h3", { children: [
									x.from.city,
									" to ",
									x.to.city,
									": let us check this for you"
								] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [st.why === "limit" ? "You have searched many times in a short while, so online results are paused for you." : "Online fares are not available right now.", " Send us these dates and we will reply with flights and prices."] }),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: "btn blue",
									onClick: () => send(x),
									children: "Send this request"
								})
							]
						}),
						st.s === "ok" && !st.list.length && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "ask",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: "No flights found on these dates" }),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "Try a day earlier or later, or a bigger airport nearby. We can also check for you." }),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: "btn blue",
									onClick: () => send(x),
									children: "Ask us to check"
								})
							]
						}),
						st.s === "ok" && !!st.list.length && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "res-h",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h3", { children: [
									x.from.city,
									" to ",
									x.to.city,
									/* @__PURE__ */ import_jsx_runtime.jsxs("small", { children: [
										date(x.out),
										x.round ? ` to ${date(x.back)}` : "",
										", ",
										people(x)
									] })
								] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "sort",
									children: [
										live && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "seg",
											role: "group",
											"aria-label": "Sort",
											children: [
												["best", "Best"],
												["price", "Cheapest"],
												["time", "Fastest"]
											].map(([k, t]) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												"aria-pressed": sort === k,
												onClick: () => setSort(k),
												children: t
											}, k))
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
											className: "pickl",
											children: ["Prices in", /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
												value: money,
												onChange: (e) => setMoney(e.target.value),
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("optgroup", {
													label: "Often used",
													children: TOP$1.filter(has).map((c) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
														value: c,
														children: [
															c,
															", ",
															cur(c).name
														]
													}, c))
												}), /* @__PURE__ */ import_jsx_runtime.jsx("optgroup", {
													label: "All currencies",
													children: CUR.filter((c) => has(c.code) && !TOP$1.includes(c.code)).map((c) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
														value: c.code,
														children: [
															c.name,
															" (",
															c.code,
															")"
														]
													}, c.code))
												})]
											})]
										}),
										lines.length > 1 && /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
											className: "pickl",
											children: ["Airline", /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
												value: line,
												onChange: (e) => setLine(e.target.value),
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
													value: "",
													children: "All airlines"
												}), lines.map((l) => /* @__PURE__ */ import_jsx_runtime.jsx("option", { children: l }, l))]
											})]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
											className: "chk",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
												type: "checkbox",
												checked: direct,
												onChange: (e) => setDirect(e.target.checked)
											}), "Direct only"]
										})
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
								className: "fares",
								children: list.map((f, k) => live ? /* @__PURE__ */ import_jsx_runtime.jsx(Fare, {
									f,
									m,
									ask,
									chat,
									tag: tag(f)
								}, x.out + sort + k + f.price) : /* @__PURE__ */ import_jsx_runtime.jsx("li", {
									className: "fare",
									children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "fare-m rec",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "al",
												children: [/* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [
													f.code,
													" ",
													f.no
												] }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
													f.from,
													" to ",
													f.to
												] })]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "al",
												children: [/* @__PURE__ */ import_jsx_runtime.jsxs("b", { children: [date(f.out), f.back ? ` to ${date(f.back)}` : ""] }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [Stop(f.stops), f.min ? `, ${hm(f.min)}` : ""] })]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "pr",
												children: /* @__PURE__ */ import_jsx_runtime.jsx(Money, {
													v: f.price,
													m
												})
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "go",
												children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
													type: "button",
													className: "btn blue small",
													onClick: () => ask(f),
													children: "Ask for this fare"
												})
											})
										]
									})
								}, k))
							}),
							!list.length && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "tip",
								children: "No flights match these filters. Untick “Direct only” or choose “All airlines” to see the rest."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "tip",
								children: [
									live ? `Guide prices${x.round ? " for the whole round trip" : ""}, for everyone in your search.${x.round ? " Times shown are for the outbound flight; we confirm the return with you." : ""}` : "Lowest prices found by other travellers in the last few days, for one adult in economy. They may have changed.",
									" The final fare is confirmed when we book.",
									m.rates && money !== "USD" ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
										" Prices in ",
										cur(money).name,
										" are converted from US dollars at today’s rate, ",
										/* @__PURE__ */ import_jsx_runtime.jsx("a", {
											href: "https://www.exchangerate-api.com",
											target: "_blank",
											rel: "noopener",
											children: "rates by Exchange Rate API"
										}),
										"."
									] }) : ""
								]
							})
						] })
					]
				})]
			})]
		})
	});
}
var HOT = [
	["DXB", "Dubai"],
	["JED", "Jeddah"],
	["RUH", "Riyadh"],
	["DOH", "Doha"],
	["KUL", "Kuala Lumpur"],
	["SIN", "Singapore"],
	["BKK", "Bangkok"],
	["LHR", "London"]
];
var Launch = ({ fly }) => {
	const { text } = useSite();
	return /* @__PURE__ */ import_jsx_runtime.jsx("section", {
		className: "launch",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "wrap",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", { children: text.flightsTitle }), /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: text.flightsLead })] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				className: "btn blue",
				onClick: () => fly(),
				children: "Search flights"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", { children: HOT.map(([c, n]) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				type: "button",
				className: "link",
				onClick: () => fly(c),
				children: ["Dhaka to ", n]
			}) }, c)) })] })]
		})
	});
};
// src/Rates.jsx
var plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function find(t, rates) {
	const all = CUR.filter((c) => !rates || rates[c.code]), q = plain(t.trim());
	if (!q) return [...TOP$1.map(cur), ...all.filter((c) => !TOP$1.includes(c.code))];
	return all.map((c) => [
		c.code.toLowerCase() === q ? 0 : c.key.startsWith(q) || c.key.includes("|" + q) ? 1 : c.code.toLowerCase().startsWith(q) ? 2 : c.key.includes(" " + q) ? 3 : q.length > 2 && c.key.includes(q) ? 4 : 9,
		(TOP$1.indexOf(c.code) + 1 || 99) - (c.code === "USD" ? 5 : 0),
		c
	]).filter((x) => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
}
function Pick({ label, value, set, rates }) {
	const id = import_react.useId(), [t, setT] = import_react.useState(null), [i, setI] = import_react.useState(0), ul = import_react.useRef(null), list = t === null ? [] : find(t, rates), v = cur(value);
	import_react.useEffect(() => {
		if (t !== null) {
			const u = ul.current, l = u?.children[i];
			if (l) {
				if (l.offsetTop < u.scrollTop) u.scrollTop = l.offsetTop;
				else if (l.offsetTop + l.offsetHeight > u.scrollTop + u.clientHeight) u.scrollTop = l.offsetTop + l.offsetHeight - u.clientHeight;
			}
		}
	}, [i, t]);
	const pick = (c) => {
		if (c) set(c.code);
		setT(null);
	}, open = (e) => {
		setT("");
		setI(0);
		e.target.select();
	};
	const key = (e) => {
		if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			e.preventDefault();
			if (t === null) return setT("");
			setI((x) => Math.max(0, Math.min(list.length - 1, x + (e.key === "ArrowDown" ? 1 : -1))));
		} else if (e.key === "Enter" && t !== null) {
			e.preventDefault();
			pick(list[i]);
		} else if (e.key === "Escape" && t !== null) {
			e.preventDefault();
			setT(null);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "field",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("label", {
				htmlFor: id,
				children: label
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				id,
				role: "combobox",
				"aria-expanded": t !== null,
				"aria-controls": id + "l",
				"aria-autocomplete": "list",
				"aria-activedescendant": t !== null && list[i] ? id + list[i].code : void 0,
				autoComplete: "off",
				spellCheck: "false",
				placeholder: v.name,
				value: t !== null ? t : `${v.code}, ${v.name}`,
				onFocus: open,
				onClick: (e) => t === null && open(e),
				onChange: (e) => {
					setT(e.target.value);
					setI(0);
				},
				onKeyDown: key,
				onBlur: () => setT(null)
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "sub",
				children: t !== null ? "Type a country or currency" : v.where
			}),
			t !== null && /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
				className: "drop",
				id: id + "l",
				role: "listbox",
				"aria-label": label,
				ref: ul,
				children: list.length ? list.map((c, k) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
					id: id + c.code,
					role: "option",
					"aria-selected": k === i,
					onPointerDown: (e) => e.preventDefault(),
					onClick: (e) => {
						pick(c);
						e.currentTarget.closest(".field").querySelector("input").blur();
					},
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: c.name }), /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: c.where.length > 60 ? c.where.slice(0, c.where.lastIndexOf(",", 60)) + " and more" : c.where })] }), /* @__PURE__ */ import_jsx_runtime.jsx("i", { children: c.code })]
				}, c.code)) : /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
					className: "none",
					children: [
						"No currency matches “",
						t,
						"”. Try the country name."
					]
				})
			})
		]
	});
}
function Rates({ data, home }) {
	const { text } = useSite(), [amt, setAmt] = import_react.useState("1"), [a, setA] = import_react.useState("USD"), [b, setB] = import_react.useState("BDT"), touched = import_react.useRef(false), r = data?.rates;
	import_react.useEffect(() => {
		if (!touched.current) {
			setB(home);
			setA(home === "USD" ? "BDT" : "USD");
		}
	}, [home]);
	const put = (f) => (x) => {
		touched.current = true;
		f(x);
	}, n = parseFloat(amt.replace(/,/g, "")) || 0, one = r ? r[b] / r[a] : NaN, day = data?.at ? (/* @__PURE__ */ new Date(data.at * 1e3)).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric"
	}) : "";
	const side = TOP$1.filter((c) => c !== b).slice(0, 10);
	return /* @__PURE__ */ import_jsx_runtime.jsx("section", {
		id: "rates",
		className: "rates",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "wrap",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "two",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", { children: text.ratesTitle }), /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: text.ratesLead })]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rt",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "conv",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "field",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									htmlFor: "amt",
									children: "Amount"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									id: "amt",
									inputMode: "decimal",
									autoComplete: "off",
									value: amt,
									maxLength: "14",
									onChange: (e) => setAmt(e.target.value.replace(/[^\d.,]/g, "")),
									onFocus: (e) => e.target.select()
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Pick, {
								label: "From",
								value: a,
								set: put(setA),
								rates: r
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "to",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: "turn link",
									onClick: () => {
										touched.current = true;
										setA(b);
										setB(a);
									},
									children: "Swap"
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Pick, {
									label: "To",
									value: b,
									set: put(setB),
									rates: r
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "ans",
								"aria-live": "polite",
								children: r ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [exact(n, a), " is"] }),
									/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: exact(n * one, b) }),
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
										exact(1, a),
										" = ",
										exact(one, b)
									] })
								] }) : /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: data === null ? "Rates could not be loaded. Refresh the page to try again." : "Loading today’s rates…" })
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "tab",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h3", { children: ["One unit in ", cur(b).name] }), /* @__PURE__ */ import_jsx_runtime.jsx("ul", { children: side.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							"aria-pressed": c === a,
							onClick: () => put(setA)(c),
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("b", { children: c }), cur(c).name] }), /* @__PURE__ */ import_jsx_runtime.jsx("em", { children: r ? exact(r[b] / r[c], b) : "–" })]
						}) }, c)) })]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "tip",
					children: [
						day && `Rates of ${day}. `,
						"These are mid-market guide rates; a bank or money changer gives its own rate. ",
						/* @__PURE__ */ import_jsx_runtime.jsx("a", {
							href: "https://www.exchangerate-api.com",
							target: "_blank",
							rel: "noopener",
							children: "Rates By Exchange Rate API"
						})
					]
				})
			]
		})
	});
}
// src/App.jsx
var Chat = () => /* @__PURE__ */ import_jsx_runtime.jsx("svg", {
	width: "1.25rem",
	height: "1.25rem",
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: "2",
	strokeLinecap: "round",
	strokeLinejoin: "round",
	"aria-hidden": "true",
	children: /* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z" })
});
var Phone = () => /* @__PURE__ */ import_jsx_runtime.jsx("svg", {
	width: "1.25rem",
	height: "1.25rem",
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: "2",
	strokeLinecap: "round",
	strokeLinejoin: "round",
	"aria-hidden": "true",
	children: /* @__PURE__ */ import_jsx_runtime.jsx("path", { d: "M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" })
});
var NAV = [
	["Flights", "#flights"],
	["Destinations", "#destinations"],
	["Services", "#services"],
	["Exchange rates", "#rates"],
	["How it works", "#how"],
	["Contact", "#contact"]
];
function Header({ plan }) {
	const { contact, notice, text } = useSite();
	const [open, setOpen] = import_react.useState(false), [solid, setSolid] = import_react.useState(false);
	import_react.useEffect(() => {
		const f = () => setSolid(scrollY > 24);
		f();
		addEventListener("scroll", f, { passive: true });
		return () => removeEventListener("scroll", f);
	}, []);
	import_react.useEffect(() => {
		const f = (e) => e.key === "Escape" && setOpen(false);
		addEventListener("keydown", f);
		return () => removeEventListener("keydown", f);
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("header", {
		className: "head" + (solid || open ? " solid" : ""),
		children: [notice.on && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "notice",
			children: notice.link ? /* @__PURE__ */ import_jsx_runtime.jsx("a", {
				href: notice.link,
				target: "_blank",
				rel: "noopener",
				children: notice.text
			}) : notice.text
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "wrap bar",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("a", {
					href: "#top",
					className: "logo",
					onClick: () => setOpen(false),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mark, {}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "nm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["AL-HAQQ ", /* @__PURE__ */ import_jsx_runtime.jsx("b", { children: "INTERNATIONAL" })] }), /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: text.slogan })]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("nav", {
					id: "menu",
					className: open ? "open" : "",
					"aria-label": "Main",
					children: [NAV.filter((x) => x[1] !== "#how").map(([t, h]) => /* @__PURE__ */ import_jsx_runtime.jsx("a", {
						href: h,
						onClick: () => setOpen(false),
						children: t
					}, h)), /* @__PURE__ */ import_jsx_runtime.jsx("a", {
						className: "only-m",
						href: tel(contact.phone),
						children: contact.phone
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					className: "btn gold small",
					onClick: () => {
						setOpen(false);
						plan("");
					},
					children: "Plan a trip"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					className: "burger" + (open ? " x" : ""),
					"aria-label": open ? "Close menu" : "Open menu",
					"aria-expanded": open,
					"aria-controls": "menu",
					onClick: () => setOpen(!open),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("i", {}), /* @__PURE__ */ import_jsx_runtime.jsx("i", {})]
				})
			]
		})]
	});
}
var clock = (tz, d) => d ? new Intl.DateTimeFormat("en-GB", {
	timeZone: tz,
	hour: "numeric",
	minute: "2-digit",
	hour12: true
}).format(d) : "–";
function gap(tz, d) {
	if (!d) return "–";
	const at = (z) => new Date(d.toLocaleString("en-US", { timeZone: z })).getTime(), h = Math.round((at(tz) - at(DHAKA.tz)) / 36e5 * 2) / 2;
	return h ? `${Math.abs(h)} ${Math.abs(h) === 1 ? "hour" : "hours"} ${h < 0 ? "behind" : "ahead"}` : "Same time";
}
function Hero({ i, setI, fly, PLACES }) {
	const { contact, text } = useSite(), [auto, setAuto] = import_react.useState(true), [now, setNow] = import_react.useState(null), box = import_react.useRef(null), p = PLACES[i];
	import_react.useEffect(() => {
		setNow(/* @__PURE__ */ new Date());
		const t = setInterval(() => setNow(/* @__PURE__ */ new Date()), 15e3);
		return () => clearInterval(t);
	}, []);
	import_react.useEffect(() => {
		if (!auto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const t = setInterval(() => {
			if (!document.hidden && box.current.getBoundingClientRect().bottom > 200) setI((x) => (x + 1) % PLACES.length);
		}, 6500);
		return () => clearInterval(t);
	}, [
		auto,
		setI,
		PLACES.length
	]);
	return /* @__PURE__ */ import_jsx_runtime.jsx("section", {
		className: "hero",
		id: "top",
		ref: box,
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "wrap hero-in",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "hero-t",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", { children: text.heroTitle }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "lead",
						children: text.heroLead
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "route",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "pick",
							role: "group",
							"aria-label": "Show the route from Dhaka to",
							children: PLACES.map((x, k) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								"aria-pressed": k === i,
								onClick: () => {
									setAuto(false);
									setI(k);
								},
								children: x.city
							}, x.code))
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("dl", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", { children: "From Dhaka" }), /* @__PURE__ */ import_jsx_runtime.jsxs("dd", { children: [km(DHAKA, p).toLocaleString("en-US"), " km"] })] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", { children: "Time there now" }), /* @__PURE__ */ import_jsx_runtime.jsx("dd", { children: clock(p.tz, now) })] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", { children: "Compared with Dhaka" }), /* @__PURE__ */ import_jsx_runtime.jsx("dd", { children: gap(p.tz, now) })] })
						] })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "acts",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							className: "btn gold",
							onClick: () => fly(p.code),
							children: ["Search flights to ", p.city]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
							className: "btn line",
							href: wa(contact),
							target: "_blank",
							rel: "noopener",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Chat, {}), "Message us on WhatsApp"]
						})]
					})
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsx(Globe, {
				place: p,
				onDrag: () => setAuto(false)
			})]
		})
	});
}
function Places({ plan, PLACES }) {
	const { text } = useSite(), [i, setI] = import_react.useState(0);
	return /* @__PURE__ */ import_jsx_runtime.jsx("section", {
		id: "destinations",
		className: "places",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "wrap",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "two",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", { children: text.placesTitle }), /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: text.placesLead })]
			}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "panels",
				children: PLACES.map((p, k) => /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
					className: k === i ? "on" : "",
					onClick: () => setI(k),
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: photo(p.img, 1100),
							srcSet: p.img.startsWith("unsplash:") ? [
								700,
								1100,
								1600
							].map((w) => `${photo(p.img, w)} ${w}w`).join(", ") : void 0,
							sizes: "(max-width: 860px) 92vw, 60vw",
							alt: p.alt,
							loading: "lazy",
							decoding: "async",
							style: { objectPosition: `${p.pos}% 50%` }
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							"aria-expanded": k === i,
							onClick: () => setI(k),
							children: p.title
						}) }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "panel-t",
							inert: k !== i,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: p.text }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								className: "btn white small",
								onClick: (e) => {
									e.stopPropagation();
									plan(p.title);
								},
								children: "Plan this trip"
							})]
						})
					]
				}, p.code))
			})]
		})
	});
}
var PATH = "M20 150C170 150 200 60 350 60S560 130 690 110S900 20 1080 24";
function How() {
	const { text, steps } = useSite();
	const ref = import_react.useRef(null), { scrollYProgress } = useScroll({
		target: ref,
		offset: ["start 80%", "end 55%"]
	}), v = useSpring(scrollYProgress, {
		stiffness: 120,
		damping: 28
	}), off = useTransform(v, (x) => Math.max(0, Math.min(100, x * 100)) + "%");
	return /* @__PURE__ */ import_jsx_runtime.jsx("section", {
		id: "how",
		className: "how",
		ref,
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "wrap",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("h2", { children: text.howTitle }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
					className: "flight",
					viewBox: "0 0 1100 180",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("path", {
							d: PATH,
							fill: "none",
							stroke: "#b9c4e2",
							strokeWidth: "2.500",
							strokeDasharray: "2 9",
							strokeLinecap: "round"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(m.path, {
							d: PATH,
							fill: "none",
							stroke: "#c08a1e",
							strokeWidth: "3",
							strokeLinecap: "round",
							style: { pathLength: v }
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(m.g, {
							style: {
								offsetPath: `path("${PATH}")`,
								offsetDistance: off,
								offsetRotate: "auto"
							},
							children: /* @__PURE__ */ import_jsx_runtime.jsx("path", {
								d: "M22 0C22-3 17-4 12-4L4-4-6-18-11-18-5-4-13-4-17-9-20-9-18 0-20 9-17 9-13 4-5 4-11 18-6 18 4 4 12 4C17 4 22 3 22 0Z",
								fill: "#14265c"
							})
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("ol", { children: steps.map((s, k) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "n",
						"aria-hidden": "true",
						children: k + 1
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h3", { children: s.t }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: s.d })
				] }, k)) })
			]
		})
	});
}
function Contact({ dest, setDest, msg, setMsg }) {
	const { contact, text } = useSite(), [st, setSt] = import_react.useState("idle");
	async function send(e) {
		e.preventDefault();
		const f = e.currentTarget, data = Object.fromEntries(new FormData(f));
		setSt("busy");
		try {
			if (!(await fetch("/api/inquiry", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data)
			})).ok) throw 0;
			f.reset();
			setDest("");
			setMsg("");
			setSt("sent");
		} catch {
			setSt("fail");
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx("section", {
		id: "contact",
		className: "contact",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "wrap con",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "con-t",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", { children: text.contactTitle }),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: text.contactLead }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("ul", { children: [
						tel(contact.phone) === tel(contact.whatsapp) ? /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Phone and WhatsApp" }), /* @__PURE__ */ import_jsx_runtime.jsx("a", {
							href: tel(contact.phone),
							children: contact.phone
						})] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Phone" }), /* @__PURE__ */ import_jsx_runtime.jsx("a", {
							href: tel(contact.phone),
							children: contact.phone
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "WhatsApp" }), /* @__PURE__ */ import_jsx_runtime.jsx("a", {
							href: wa(contact),
							target: "_blank",
							rel: "noopener",
							children: contact.whatsapp
						})] })] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Email" }), /* @__PURE__ */ import_jsx_runtime.jsx("a", {
							href: "mailto:" + contact.email,
							children: contact.email
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Office" }), /* @__PURE__ */ import_jsx_runtime.jsx("a", {
							href: map(contact),
							target: "_blank",
							rel: "noopener",
							children: contact.address
						})] }),
						contact.hours && /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Office hours" }), /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: contact.hours })] })
					] })
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: send,
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", { children: ["Full name", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "name",
						required: true,
						maxLength: "100",
						autoComplete: "name"
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", { children: ["Email", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "email",
						type: "email",
						required: true,
						maxLength: "150",
						autoComplete: "email"
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", { children: [
						"Phone or WhatsApp ",
						/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: "optional" }),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "phone",
							type: "tel",
							maxLength: "40",
							autoComplete: "tel"
						})
					] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", { children: ["Destination or service", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						id: "dest",
						name: "destination",
						required: true,
						maxLength: "200",
						value: dest,
						onChange: (e) => setDest(e.target.value)
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "full",
						children: [
							"Dates, travellers, anything else ",
							/* @__PURE__ */ import_jsx_runtime.jsx("small", { children: "optional" }),
							/* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
								name: "message",
								rows: "5",
								maxLength: "4000",
								value: msg,
								onChange: (e) => setMsg(e.target.value)
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "website",
						className: "trap",
						tabIndex: "-1",
						autoComplete: "off",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "btn blue full",
						disabled: st === "busy",
						children: st === "busy" ? "Sending…" : "Send inquiry"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "note full " + st,
						role: "status",
						children: [st === "sent" && "Inquiry sent. We will reply to your email or phone.", st === "fail" && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
							"Your inquiry was not sent. ",
							/* @__PURE__ */ import_jsx_runtime.jsx("a", {
								href: wa(contact),
								target: "_blank",
								rel: "noopener",
								children: "Send it on WhatsApp"
							}),
							" or call ",
							contact.phone,
							"."
						] })]
					})
				]
			})]
		})
	});
}
function App({ site }) {
	const { contact } = site, PLACES = site.places.filter((p) => p.on);
	const [i, setI] = import_react.useState(0), [dest, setDest] = import_react.useState(""), [msg, setMsg] = import_react.useState(""), [want, setWant] = import_react.useState(null), [dock, setDock] = import_react.useState(false);
	import_react.useEffect(() => {
		const f = () => setDock(scrollY > innerHeight * .8 && document.getElementById("contact").getBoundingClientRect().top > innerHeight * .75);
		f();
		addEventListener("scroll", f, { passive: true });
		return () => removeEventListener("scroll", f);
	}, []);
	const [rates, setRates] = import_react.useState(void 0), [money, setMoneyRaw] = import_react.useState("BDT"), setMoney = (c) => {
		setMoneyRaw(c);
		keepCur(c);
	};
	import_react.useEffect(() => {
		setMoneyRaw(firstCur());
		loadRates().then(setRates);
	}, []);
	const [air, setAir] = import_react.useState(false), mine = import_react.useRef(false);
	import_react.useEffect(() => {
		const f = () => {
			const on = location.hash === "#flights";
			if (!on) mine.current = false;
			setAir(on);
		};
		f();
		addEventListener("hashchange", f);
		addEventListener("popstate", f);
		return () => {
			removeEventListener("hashchange", f);
			removeEventListener("popstate", f);
		};
	}, []);
	const fly = (code) => {
		if (code) setWant({ code });
		mine.current = true;
		location.hash = "flights";
	};
	const shut = () => {
		if (mine.current) history.back();
		else {
			history.replaceState(null, "", "/");
			setAir(false);
		}
	};
	const planFlight = (t, m) => {
		history.replaceState(null, "", "/");
		mine.current = false;
		setAir(false);
		setTimeout(() => plan(t, m), 30);
	};
	const plan = (t, m) => {
		if (t) setDest(t);
		if (m) setMsg(m);
		document.getElementById("contact").scrollIntoView();
		setTimeout(() => document.querySelector("#contact input[name=name]")?.focus({ preventScroll: true }), 700);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(SiteCtx.Provider, {
		value: site,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(LazyMotion, {
			features: domAnimation,
			strict: true,
			children: /* @__PURE__ */ import_jsx_runtime.jsxs(MotionConfig, {
				reducedMotion: "user",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("a", {
						className: "skip",
						href: "#destinations",
						children: "Skip to content"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Header, { plan }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("main", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Hero, {
							i,
							setI,
							fly,
							PLACES
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Launch, { fly }),
						/* @__PURE__ */ import_jsx_runtime.jsx(Places, {
							plan,
							PLACES
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Services, {
							place: PLACES[i],
							plan
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(How, {}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Rates, {
							data: rates,
							home: money
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Contact, {
							dest,
							setDest,
							msg,
							setMsg
						})
					] }),
					/* @__PURE__ */ import_jsx_runtime.jsx("footer", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "wrap foot",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "logo",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mark, {}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "nm",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["AL-HAQQ ", /* @__PURE__ */ import_jsx_runtime.jsx("b", { children: "INTERNATIONAL" })] }), /* @__PURE__ */ import_jsx_runtime.jsx("small", { children: site.text.slogan })]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("nav", {
								"aria-label": "Footer",
								children: [NAV.map(([t, h]) => /* @__PURE__ */ import_jsx_runtime.jsx("a", {
									href: h,
									children: t
								}, h)), contact.facebook && /* @__PURE__ */ import_jsx_runtime.jsx("a", {
									href: contact.facebook,
									target: "_blank",
									rel: "noopener",
									children: "Facebook"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
								"© ",
								(/* @__PURE__ */ new Date()).getFullYear(),
								" AL-HAQQ INTERNATIONAL. All rights reserved."
							] })
						]
					}) }),
					/* @__PURE__ */ import_jsx_runtime.jsx(Flights, {
						open: air,
						want,
						onClose: shut,
						plan: planFlight,
						data: rates,
						money,
						setMoney
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "dock" + (dock ? " show" : ""),
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("a", {
							href: tel(contact.phone),
							className: "only-m",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Phone, {}), "Call"]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
							href: wa(contact),
							target: "_blank",
							rel: "noopener",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Chat, {}), "WhatsApp"]
						})]
					})
				]
			})
		})
	});
}
// src/server.jsx
var esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;"
})[c]), json = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
function page(template, s) {
	const put = {
		"<!--app-->": import_server_node.renderToString(/* @__PURE__ */ import_jsx_runtime.jsx(App, { site: s })),
		"%TITLE%": esc(s.text.seoTitle),
		"%DESC%": esc(s.text.seoDesc),
		"<!--ld-->": `<script type="application/ld+json">${json({
			"@context": "https://schema.org",
			"@type": "TravelAgency",
			name: "AL-HAQQ INTERNATIONAL",
			url: "https://www.alhaqqint.com/",
			logo: "https://www.alhaqqint.com/icon-512.jpg",
			image: "https://www.alhaqqint.com/share.jpg",
			slogan: s.text.slogan,
			email: s.contact.email,
			telephone: digitsTel(s.contact.phone),
			address: s.contact.address,
			...s.contact.facebook && { sameAs: [s.contact.facebook] }
		})}<\/script>`,
		"<!--site-->": `<script>window.__SITE__=${json(s)}<\/script>`
	};
	return template.replace(/<!--(?:app|ld|site)-->|%(?:TITLE|DESC)%/g, (k) => put[k]);
}
export { DEFAULTS, clean, page };
