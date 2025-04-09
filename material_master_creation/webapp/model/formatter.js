sap.ui.define([], function () {
    "use strict";

    return {
        concatenateStatusAndSubject: function (status, levelName) {
            var statusText;
        
            if (status === "READY") {
                statusText = "Pending with " + levelName;
            } else if (status === "COMPLETED") {
                return "PENDING APPROVAL";
            } else {
                statusText = status;
            }
        
            return statusText;
        },


        statusColorFormatter: function (status) {
            if (status === "READY" || status === "COMPLETED") {
                return "color: orange;";
            } else {
                return "orangeText";
            }
        },
        statusText: function (Status) {
            if (Status === "RUNNING") {
                return "Started the Process";
            } else {
                return Status;
            }
        },
        statusModify: function (STATUS) {
            if (STATUS === "RUNNING") {
                return "Started the Process";
            }
            else if (STATUS === "READY") {
                return "Created the Task";
            } else if (STATUS === "COMPLETED") {
                return "Completed the Task";
            } else {
                return STATUS;
            }
        },

        getLevelName1: function(levelName, status){
            if (status === "COMPLETED") {
                return "PENDING APPROVAL"; 
            } else if (status === "READY") {
                if (levelName) {
                    var keyValueMap = {
                        "FINANCE": "Finance",
                        "SALES_MARKETING": "Sales Marketing",
                        "PRODUCTION": "Production Plant",
                        "QUALITY": "Quality",
                        "PROCUREMENT": "Procurement",
                        "STORE": "Store"
                    };
                    var levelDisplayName = keyValueMap[levelName];
                    if (levelDisplayName) {
                        return "PENDING with " + levelDisplayName;
                    }
                }
            } else {
                if (levelName) {
                    var keyValueMap = {
                        "FINANCE": "Finance",
                        "SALES_MARKETING": "Sales Marketing",
                        "PRODUCTION": "Production Plant",
                        "QUALITY": "Quality",
                        "PROCUREMENT": "Procurement",
                        "STORE": "Store"
                    };
                    return keyValueMap[levelName];
                }
            }
        },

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

		getLevelName: function(levelName){
			if(levelName === ""){
                return "Approval";
            }
            else if(levelName){
				var keyValueMap = {
					"FINANCE": "Finance Data",
					"SALES_MARKETING": "Sales Marketing Data",
					"PRODUCTION": "Production Plant Data",
					"QUALITY": "Quality Data",
					"PROCUREMENT": "Procurement Data",
					"STORE" : "Store Data"
				};
				return keyValueMap[levelName];
			}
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
        

    };
});