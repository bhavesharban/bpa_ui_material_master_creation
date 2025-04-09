sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/uxap/ObjectPageSection",
    "sap/uxap/ObjectPageSubSection",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/ui/core/BusyIndicator",
    "com/ibs/materialmasterapprovalform/model/formatter"
    
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, ObjectPageSection, ObjectPageSubSection, Fragment, JSONModel, MessageBox,BusyIndicator,formatter) {
        "use strict";
        var that = null;
        
        return Controller.extend("com.ibs.materialmasterapprovalform.controller.MyTaskUI", {
            formatter:formatter,
            onInit: function () {
                that = this;
                var oRouter = this.getOwnerComponent().getRouter().getRoute("RouteMyTaskUI");
			    oRouter.attachPatternMatched(this.handleRouteMatched, this);

            },
        
            handleRouteMatched: function (oEvent) {
                that = this;
                var data = this.getOwnerComponent().getModel("context").getData();

                var oModel = new JSONModel(data);
                this.getView().setModel(oModel, "context");

                var baseModel = new JSONModel();
                this.getView().setModel(baseModel, "baseModel");

                this.loadLevels(data);
                this.getUserData();
            },

            checkDataValidation:function(){
                const properties = [
                    "/procurement/GOOD_RECIEPT_PROCESSING_TIME",
                    "/procurement/DENOMINATOR_CONVERSION_TO_BUOM",
                    "/procurement/NUMERATOR_CONVERSION_TO_BUOM",
                    "/procurement/LENGTH_UOM",
                    "/procurement/WIDTH_UOM",
                    "/procurement/HEIGHT_UOM",
                    "/procurement/VOLUME_UOM",
                    "/procurement/GROSS_WEIGHT_UOM",
                    "/production_plant/MINIMUM_LOT_SIZE",
                    "/production_plant/MAXIMUM_LOT_SIZE",
                    "/production_plant/FIXED_LOT_SIZE",
                    "/production_plant/MAX_STOCK_LEVEL",
                    "/production_plant/ASSEMBLY_SCRAP_PERCENTAGE",
                    "/store/MAXIMUM_STORAGE_PERIOD",
                    "/sales_marketing/MIN_ORDER_QUANTITY_BUOM",
                    "/sales_marketing/MIN_DELIVERY_QUANTITY",
                    "/sales_marketing/DELIVERY_UNIT",
                    "/quality/MINIMUM_REMAINING_SHELF_LIFE",
                    "/quality/TOTAL_SHELF_LIFE",
                    "/production_plant/SAFETY_STOCK",
                    "/production_plant/MINIMUM_SAFETY_STOCK"
                ];
                
                const model = that.getView().getModel("context");
                
                properties.forEach(function (property) {
                    const value = model.getProperty(property);
                    if(property === "/procurement/DENOMINATOR_CONVERSION_TO_BUOM" || property === "/procurement/NUMERATOR_CONVERSION_TO_BUOM"){
                        model.setProperty(property, "1");
                    }
                    else if (value === "") {
                        model.setProperty(property, "0");
                    }
                });

                if(that.getView().getModel("context").getProperty("/sales_marketing/SALES_ORGANIZATION") === ""){          
                    model.setProperty("/sales_marketing/SALES_ORGANIZATION","1000");
                    model.setProperty("/sales_marketing/DISTRIBUTION_CHANNEL","00");
                    model.setProperty("/sales_marketing/ACCOUNT_ASSIGNMENT_GROUP","09");

                }
                
            },


            loadLevels: function (jobj) {
                BusyIndicator.show(0);
                var keyValueMap = {
                     "FINANCE": "Finance",
                     "SALES_MARKETING": "Sales Marketing",
                     "PRODUCTION": "Production Plant",
                     "QUALITY": "Quality",
                     "PROCUREMENT": "Procurement",
                     "STORE" : "Store"
                 };
                var levels = jobj['levels'];
                var level1 = levels.LEVEL_1,
                level2 = levels.LEVEL_2,
                level3 = levels.LEVEL_3,
                level4 = levels.LEVEL_4,
                level5 = levels.LEVEL_5;
                
     
              
                 var sBaseFragmentFilePath = "com.ibs.materialmasterapprovalform.view.Fragment.";
                 var oObjectPageLayout = this.byId("objectPageLayout");
                 
                 var levelArray = [level1, level2, level3, level4, level5];
                 this.loadInitiatior();
                 for (var i = 0; i < levelArray.length; i++) {
  
                    if(levelArray[i] !== " "){
                        var oSubSection = new ObjectPageSubSection();
                        var sFragPath = sBaseFragmentFilePath + levelArray[i];
                        this.getView().getModel("context").setProperty("/" + levelArray[i] + "", false);
                        this._loadFragment(sFragPath, oSubSection);
                        var title = keyValueMap[levelArray[i]];
                        var oSection = new ObjectPageSection({
                            title: title,
                            subSections: [oSubSection],
                            visible: true,
                            

                        });
                        oObjectPageLayout.addSection(oSection);
                    }
                }
                BusyIndicator.hide();      
             },
     
             _loadFragment: function (sFragmentPath, oObjectPageSubSection) {
     
                 var oView = this.getView();
     
                 Fragment.load({
                     id: oView.getId(),
                     name: sFragmentPath,
                     controller: this
                 }).then(function (oFragment) {
                     oObjectPageSubSection.addBlock(oFragment);
                 }).catch(function (oError) {
                     // Handle errors here
                     console.error("Error loading fragment: ", oError);
                 });
             },

             loadInitiatior: function () {
                var sFragPath = "com.ibs.materialmasterapprovalform.view.Fragment.initiator";
                var oObjectPageLayout = this.byId("objectPageLayout");
                var oSubSection = new ObjectPageSubSection();
                
                this._loadFragment(sFragPath, oSubSection);
    
                var oSection = new ObjectPageSection({
                    title: "Initiator",
                    subSections: [oSubSection],
                    visible: true,
                    
    
                });
                oObjectPageLayout.addSection(oSection);
            },
            getUserData: function () {
           
                var appId = this.getOwnerComponent().getManifestEntry("/sap.app/id");
                var appPath = appId.replaceAll(".", "/");
                var appModulePath = jQuery.sap.getModulePath(appPath);
                var url= appModulePath + "/user-api/attributes";
                return new Promise(function (resolve, reject) {
                    $.ajax({
                        url: url,
                        type: 'GET',
                        contentType: 'application/json',
                        success: function (data, response) {
                            var userEmail = data.email
                            
                            that.OnGetApi(userEmail);
                        },
                        error: function (oError) {
                            MessageBox.error("Error while loading User Details");
                        }
                    });
                });
            },
            OnGetApi: function (userEmail) {
                var appId = this.getOwnerComponent().getManifestEntry("/sap.app/id");
                    var appPath = appId.replaceAll(".", "/");
                    var appModulePath = jQuery.sap.getModulePath(appPath);
                var aData = jQuery.ajax({
                    type: "GET",
                    contentType: "application/xml",
                    url: appModulePath + "/bpmworkflowruntime1/public/workflow/rest/v1/workflow-instances?$orderby=startedAt%20desc&$top=1000&$inlinecount=allpages&$expand=attributes&definitionId=us10.ibs-portal-dev.materialcreation.materialMasterCreationMainProcess&status=RUNNING&startedBy="+userEmail,
                    method: "GET",
                    async: false,
                    headers: {
                        "X-CSRF-Token": "Fetch"
                    },
                    success: function (odata, response, data, textStatus, jqXHR) {
                        var reqNo = that.getView().getModel("context").getData().request_no;
                        for (let index = 0; index < odata.length; index++) {
                            if(reqNo === odata[index].attributes[0].value){
                                var reqDate = odata[index].startedAt;
                                var createdUser = odata[index].startedBy;
                                that.getView().getModel("baseModel").setProperty("/reqDate",reqDate);
                                that.getView().getModel("baseModel").setProperty("/createdUser",createdUser);
                                return
                            }
                            
                        }
    
                    },
                    error: function (error) {
                        BusyIndicator.hide();
                        MessageBox.error("Error while loading User details and creation Date");
                    }
    
                });
            },
        });
    });
