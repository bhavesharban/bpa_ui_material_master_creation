/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"comibs/material_master_approval_form/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
