/*\
title: test-hooks.js
type: application/javascript
tags: [[$:/tags/test-spec]]

Tests the global hooks mechanism.

\*/

"use strict";

describe("Hooks", function() {

	var addedHooks = [];

	function addHook(hookName,handler) {
		$tw.hooks.addHook(hookName,handler);
		addedHooks.push({name: hookName,handler: handler});
	}

	afterEach(function() {
		addedHooks.forEach(function(hook) {
			$tw.hooks.removeHook(hook.name,hook.handler);
		});
		addedHooks = [];
	});

	it("should warn when known pipe-mode hooks omit a return value", function() {
		spyOn(console,"warn");
		var hookNames = [
			"th-saving-tiddler",
			"th-renaming-tiddler",
			"th-importing-tiddler",
			"th-opening-default-tiddlers-list"
		];
		hookNames.forEach(function(hookName,index) {
			var handler = function() {};
			var value = hookName === "th-opening-default-tiddlers-list" ? ["value"] : new $tw.Tiddler({title: "value"});
			addHook(hookName,handler);
			expect($tw.hooks.invokeHook(hookName,value)).toBeUndefined();
			expect(console.warn.calls.argsFor(index)[0]).toContain("Hook '" + hookName + "'");
		});
	});

	it("should preserve return values from known pipe-mode hooks", function() {
		spyOn(console,"warn");
		var tiddler = new $tw.Tiddler({title: "value"});
		addHook("th-saving-tiddler",function(value) {
			return value;
		});
		expect($tw.hooks.invokeHook("th-saving-tiddler",tiddler)).toBe(tiddler);
		expect(console.warn).not.toHaveBeenCalled();
	});

	it("should not warn for notification hooks that omit a return value", function() {
		spyOn(console,"warn");
		addHook("th-deleting-tiddler",function() {});
		expect($tw.hooks.invokeHook("th-deleting-tiddler",{title: "test"})).toBeUndefined();
		expect(console.warn).not.toHaveBeenCalled();
	});

	it("should not warn for cancellable hooks that omit a return value", function() {
		spyOn(console,"warn");
		addHook("th-importing-file",function() {});
		expect($tw.hooks.invokeHook("th-importing-file",{file: {}})).toBeUndefined();
		expect(console.warn).not.toHaveBeenCalled();
	});

});
