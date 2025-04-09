/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"comibs/material_master_creation_forms/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
