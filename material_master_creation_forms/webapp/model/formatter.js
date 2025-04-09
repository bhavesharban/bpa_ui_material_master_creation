sap.ui.define([], function () {
	"use strict";
	return {


		formatDate: function (inputDateString) {
			if (!inputDateString) {
				return "";
			}
			var inputDate = new Date ();
			var dateFormat = sap.ui.core.format.DateFormat.getDateInstance({
				pattern: "dd/MM/yyyy"
			});
			return dateFormat.format(inputDate);
		},

		formatDateTime: function (sValue) {
            if (sValue) {
                var iTime = parseInt(sValue.replace(/[^0-9]/g, ""), 10);
                var oDate = new Date(iTime);
                var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({ pattern: "dd/MM/yyyy" });
                return oDateFormat.format(oDate);
            }
            return "";
        },

		getLevelName: function(levelName){
			if(levelName){
				var keyValueMap = {
					"FINANCE": "Finance",
					"SALES_MARKETING": "Sales Marketing",
					"PRODUCTION": "Production Plant",
					"QUALITY": "Quality",
					"PROCUREMENT": "Procurement",
					"STORE" : "Store"
				};
				return keyValueMap[levelName];
			}
		}

	};
});