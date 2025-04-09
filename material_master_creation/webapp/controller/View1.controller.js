sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "../model/formatter",
    "sap/ui/core/format/DateFormat",
    "sap/ui/core/BusyIndicator",
    "sap/uxap/ObjectPageSection",
    "sap/uxap/ObjectPageSubSection",
    "sap/ui/core/Fragment",
    "sap/ui/core/ValueState",
    "sap/m/MessageStrip"
    
],
function (Controller, JSONModel, MessageBox, formatter, DateFormat, BusyIndicator,ObjectPageSection, ObjectPageSubSection,Fragment,ValueState,MessageStrip) {
    "use strict";
    var that;
    var userEmail,flag = true,tempLogData,instanceID;
    return Controller.extend("com.ibs.materialmastercreation.controller.View1", {
        formatter: formatter,
        onInit: function () {
            that = this;
            var baseModel = new JSONModel();
            this.getView().setModel(baseModel, "baseModel");
            that.getView().setBusy(true);
            this.getUserData();
           
        },

        getUserData: function () {
            //Test
            var url= that._getRuntimeBaseURL() + "/user-api/attributes";
            return new Promise(function (resolve, reject) {
                $.ajax({
                    url: url,
                    type: 'GET',
                    contentType: 'application/json',
                    success: function (data, response) {
                        userEmail = data.email
                        
                        that.OnGetApi();
                    },
                    error: function (oError) {
                        that.getView().setBusy(false);
                        MessageBox.error("Error while loading User Details");
                    }
                });
            });
        },

        _getRuntimeBaseURL: function () {
            var appId = this.getOwnerComponent().getManifestEntry("/sap.app/id");
            var appPath = appId.replaceAll(".", "/");
            var appModulePath = jQuery.sap.getModulePath(appPath);

            return appModulePath;
        },

        OnGetApi: function () {
            that.getView().setBusy(true);
            jQuery.ajax({
                type: "GET",
                contentType: "application/xml",
                url: that._getRuntimeBaseURL() + "/bpmworkflowruntime/public/workflow/rest/v1/workflow-instances?$orderby=startedAt%20desc&$top=1000&$inlinecount=allpages&$expand=attributes&definitionId=us10.ibs-portal-dev.materialcreation.materialMasterCreationMainProcess&status=RUNNING&startedBy="+userEmail+"",
                method: "GET",
                async: false,
                headers: {
                    "X-CSRF-Token": "Fetch"
                },
                success: function (odata, response, data, textStatus, jqXHR) {
                    
                    var data = new JSONModel(odata);
                    that.getView().setModel(data, "masterData");
                    if (odata && odata.length > 0){
                        var subprocessId = odata[0].rootInstanceId;
                        instanceID = odata[0].rootInstanceId;  // Used while getting Approval Data
                        that.SubProcessApi(subprocessId);
                    }else{
                        that.getView().setBusy(false);
                        that.byId("SplitApp").to(that.createId("detail3"));
                    }
                },
                error: function (error) { 
                    that.getView().setBusy(false);
                    MessageBox.error("Error while loading Master Data");
                 }

            });
        },

        handleShowSearchBox: function () {
            var oView = this.getView();
            var sValue = oView.byId("searchFieldId").getValue();

            if (sValue) {
                var oFilter = new Filter("startedBy", FilterOperator.BT, sValue);
                var oList = oView.byId("listId");
                var oBinding = oList.getBinding("items");

                oBinding.filter(oFilter);
            } else {
                oList.getBinding("items").filter([]);
            }
        },

        OnIdPress: function (oEvent) {
            that.getView().setBusy(true);
            flag = false;
            var currentObject = oEvent.getParameter("listItem").getBindingContext("masterData").getObject();
            tempLogData = {
                subject: "",
                status: currentObject.status,
                startedAt: currentObject.startedAt,
                processor: currentObject.startedBy
            },
            this.byId("SplitApp").to(this.createId("detail"));
            this.resetValueHelpFields();
            var id = oEvent.getParameter("listItems")[0].getAggregation("attributes")[1].getProperty("text");
            instanceID = id;
            that.SubProcessApi(id);      

        },


        SubProcessApi: function (subprocessId) {
        
            jQuery.ajax({
                type: "GET",
                contentType: "application/xml",
                url: that._getRuntimeBaseURL() + "/bpmworkflowruntime/public/workflow/rest/v1/workflow-instances?$orderby=startedAt%20desc&$top=100&$inlinecount=none&definitionId=us10.ibs-portal-dev.materialcreation.sP_MaterialMasterCreationRequest&rootInstanceId=" + subprocessId,
                async: false,
                headers: {
                    "X-CSRF-Token": "Fetch"
                },
                success: function (odata) {
                    if (odata && odata.length > 0) {
                        var SubId = odata[0].id;
                        that.AllSubProcessApi(SubId);
                    } else {
                        console.error("No data returned from SubProcessApi");
                    }
                },
                error: function (error) {
                    that.getView().setBusy(false);
                    MessageBox.error("Error while reading SubProcessApi Data");
                }
            });
        },

        AllSubProcessApi: function (SubId) {
            jQuery.ajax({
                type: "GET",
                contentType: "application/xml",
                url: that._getRuntimeBaseURL() + "/bpmworkflowruntime/public/workflow/rest/v1/task-instances?$top=1&$inlinecount=none&$orderby=createdAt%20desc&workflowInstanceId=" + SubId,
                async: false,
                headers: {
                    "X-CSRF-Token": "Fetch"
                },
                success: function (odata) {
                    if (odata && odata.length > 0) {
                        var SubId2 = odata[0].id;
                        var WorkflowID = odata[0].workflowInstanceId;
                        that.getView().getModel("baseModel").setProperty("/reqDate",odata[0].createdAt);
                        that.getView().getModel("baseModel").setProperty("/createdUser",odata[0].createdBy);
                        
                        that.SubProcessContextApi(SubId2,WorkflowID);
                        
                    } else {
                        console.error("No data returned from AllSubProcessApi");
                    }
                },
                error: function (error) {
                    that.getView().setBusy(false);
                    MessageBox.error("Error in AllSubProcessApi: ", error);
                    
                }
            });
        },
        SubProcessContextApi: function (SubId2,WorkflowID) {
            jQuery.ajax({
                type: "GET",
                contentType: "application/xml",
                url: that._getRuntimeBaseURL() + "/bpmworkflowruntime/public/workflow/rest/v1/task-instances/"+ SubId2+"/context",
                method: "GET",
                async: false,
                headers: {
                    "X-CSRF-Token": "Fetch"
                },
                success: function (odata, response, data, textStatus, jqXHR) {
                
                    var data = new JSONModel(odata);
                    that.getView().setModel(data, "context");
                    that.WorkflowApi(odata.levels,WorkflowID);
                },
                error: function (error) {  
                that.getView().setBusy(false);
                MessageBox.error("Error while reading Context Data");
            }
            });
        },

        WorkflowApi: function (levels,WorkflowID) {
            jQuery.ajax({
                type: "GET",
                contentType: "application/xml",
                url: that._getRuntimeBaseURL() + "/bpmworkflowruntime/public/workflow/rest/v1/task-instances?$top=100&$inlinecount=none&$orderby=createdAt%20asc&workflowInstanceId=" + WorkflowID + "",
                method: "GET",
                async: false,
                headers: {
                    "X-CSRF-Token": "Fetch"
                },
                success: function (odata, response, data, textStatus, jqXHR) {
                    var level1 = levels.LEVEL_1,
                        level2 = levels.LEVEL_2,
                        level3 = levels.LEVEL_3,
                        level4 = levels.LEVEL_4,
                        level5 = levels.LEVEL_5;
                    
                    var levelarray =[level1,level2,level3,level4,level5];
                    var logArray = []
                    if(flag){
                        var masterData = that.getView().getModel("masterData").getData()[0];
                        logArray.push({
                            subject: "",
                            status: masterData.status,
                            startedAt: masterData.startedAt,
                            processor: masterData.startedBy
                        });
                    }else{
                        logArray.push(tempLogData);
                        tempLogData = "";
                    }
                    for(var i=0;i<odata.length;i++){
                        logArray.push(
                            {
                                subject:levelarray[i],
                                status: odata[i].status,
                                startedAt: odata[i].createdAt,
                                processor: odata[i].processor
                            }
                        )
                    }
                    var logModel = new JSONModel(logArray);
                    that.getView().setModel(logModel, "logModel");
                    if(odata.length === 5 && odata[4].status === "COMPLETED"){
                        that.ApprovalApi();
                    }else{
                        that.getlevels();
                    }
                    

                },
                error: function (error) {  
                    that.getView().setBusy(false);
                    MessageBox.error("Error while reading SubProcess Context Api");
                }
            });
        },

        ApprovalApi : function (){
        
          jQuery.ajax({
              type: "GET",
              contentType: "application/xml",
              url: that._getRuntimeBaseURL() + "/bpmworkflowruntime/public/workflow/rest/v1/workflow-instances?$orderby=startedAt%20desc&$inlinecount=allpages&definitionId=us10.ibs-portal-dev.materialcreation.sP_ApprovalMaterialMasterCreationRequest&rootInstanceId=" + instanceID,
              method: "GET",
              async: false,
              headers: {
                  "X-CSRF-Token": "Fetch"
              },
              success: function (odata, response, data, textStatus, jqXHR) {
                  
                  var ApprovalId = odata[0].id;
                  that.ApprovalContext(ApprovalId);

              },
              error: function (error) { 
                    that.getView().setBusy(false);
                    MessageBox.error("Error while reading Approval Api");
               }
          });
        },
        ApprovalContext : function(ApprovalId){
            
            jQuery.ajax({
                type: "GET",
                contentType: "application/xml",
                url: that._getRuntimeBaseURL() + "/bpmworkflowruntime/public/workflow/rest/v1/workflow-instances/"+ ApprovalId+"/context",
                method: "GET",
                async: false,
                headers: {
                    "X-CSRF-Token": "Fetch"
                },
                success: function (odata, response, data, textStatus, jqXHR) {
                    var levelName = odata.startEvent.levels.LEVEL_5;
                    var keyValueMap = {
                        "FINANCE": "finance",
                        "SALES_MARKETING": "sales_marketing",
                        "PRODUCTION": "production_plant",
                        "QUALITY": "quality",
                        "PROCUREMENT": "procurement",
                        "STORE" : "store"
                    };
                    that.getView().getModel("context").getData()[keyValueMap[levelName]] = odata.startEvent[keyValueMap[levelName]];
                    that.getView().getModel("context").getData().levels.LEVEL_NAME = "";
                    that.getlevels();                    
                   
                },
                error: function (error) {
                    that.getView().setBusy(false);
                    MessageBox.error("Error while reading Approval Api");
                }
            });
        },

        getlevels: function () {
             var keyValueMap = {
                 "FINANCE": "Finance",
                 "SALES_MARKETING": "Sales Marketing",
                 "PRODUCTION": "Production Plant",
                 "QUALITY": "Quality",
                 "PROCUREMENT": "Procurement",
                 "STORE" : "Store"
             };
             var levels = that.getView().getModel("context").getData().levels;
             var level1 = levels.LEVEL_1,
                 level2 = levels.LEVEL_2,
                 level3 = levels.LEVEL_3,
                 level4 = levels.LEVEL_4,
                 level5 = levels.LEVEL_5,
                 levelName = levels.LEVEL_NAME;
             
             var sBaseFragmentFilePath = "com.ibs.materialmastercreation.view.Fragment.";
             var oObjectPageLayout = this.byId("objectPageLayout");
             var sections = oObjectPageLayout.getSections();
             for (var j = 0; j < sections.length; j++) {
                 oObjectPageLayout.removeSection(sections[j]);
                 sections[j].destroy();
             }
             var levelArray = [level1, level2, level3, level4, level5];
             this.loadInitiatior();
             for (var i = 0; i < levelArray.length; i++) {
 
                 if (levelArray[i] === levelName) {
                    that.getView().setBusy(false);  
                    return;
 
                 } else {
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
             that.getView().setBusy(false);
 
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
            var sFragPath = "com.ibs.materialmastercreation.view.Fragment.initiator";
            var oObjectPageLayout = this.byId("objectPageLayout");
            var oSubSection = new ObjectPageSubSection();
            
            this._loadFragment(sFragPath, oSubSection);

            var oSection = new ObjectPageSection({
                title: "Initiator",
                subSections: [oSubSection],
                visible: true

            });
            oObjectPageLayout.addSection(oSection);
        },

        onShowLog: function () {
            var oDynamicSideContent = this.getView().byId("DynamicSideContent");
            oDynamicSideContent.setSideContentVisibility("ShowAboveS");

            var oShowLogButton = this.getView().byId("showLogButton");
            var oHideLogButton = this.getView().byId("hideLogButton");

            oShowLogButton.setVisible(false);
            oHideLogButton.setVisible(true);
        },

        onHideLog: function () {
            var oDynamicSideContent = this.getView().byId("DynamicSideContent");
            oDynamicSideContent.setSideContentVisibility("NeverShow");

            var oShowLogButton = this.getView().byId("showLogButton");
            var oHideLogButton = this.getView().byId("hideLogButton");
            
            oShowLogButton.setVisible(true);
            oHideLogButton.setVisible(false);
            
        },

        OnAddButton:function(oEvent){
            that.getView().setBusy(true);
            this.byId("SplitApp").to(this.createId("detail2"));
            that.getView().getModel("baseModel").setProperty("/Plant",false);
            that.getView().getModel("baseModel").setProperty("/common",false);

            this.readData("/I_MaterialTypeText","materialTypeModel","materialTypeModel",[
                { path: "MaterialType", operator: sap.ui.model.FilterOperator.EQ, value1: 'ROH' },
                { path: "MaterialType", operator: sap.ui.model.FilterOperator.EQ, value1: 'VERP' },
                { path: "MaterialType", operator: sap.ui.model.FilterOperator.EQ, value1: 'HALB' },
                { path: "MaterialType", operator: sap.ui.model.FilterOperator.EQ, value1: 'FERT' },
                { path: "MaterialType", operator: sap.ui.model.FilterOperator.EQ, value1: 'HIBE' },
                { path: "MaterialType", operator: sap.ui.model.FilterOperator.EQ, value1: 'ERSA' },
                { path: "Language", operator: sap.ui.model.FilterOperator.EQ, value1: 'EN' }
            ]);
            this.readData("/ZZ1_Company","companyModel","companyModel");
        },

        onCompanyChange:function(oEvent){
            var companyCode = oEvent.mParameters.newValue;
            if(companyCode === ""){
                that.resetValueHelpFields();
                that.getView().getModel("baseModel").setProperty("/Plant",false);
                that.getView().getModel("baseModel").setProperty("/common",false);
            }else{
                var DescriptionValue = oEvent.getSource().getProperty("selectedKey");
                that.getView().getModel("baseModel").setProperty("/CompanyCodeName", DescriptionValue);

                this.readData("/ZZ1_ValuationArea","plantModel","plantModel",[{
                    path: "CompanyCode", operator: sap.ui.model.FilterOperator.EQ, value1: companyCode
                }]);
                that.getView().getModel("baseModel").setProperty("/Plant",true);
            }
        },

        onPlantChange:function(oEvent){
            var plantName = oEvent.mParameters.newValue;
            var DescriptionValue = oEvent.getSource().getProperty("selectedKey");
            that.getView().getModel("baseModel").setProperty("/PlantName", DescriptionValue);

            this.readData("/Z_Division","divisionModel","divisionModel",[{
                path: "Plant", operator: sap.ui.model.FilterOperator.EQ, value1: plantName
            }]);
            this.readData("/I_MaterialGroupText","materialGroupModel","materialGroupModel",[
                { path: "Language", operator: sap.ui.model.FilterOperator.EQ, value1: 'EN' }
            ]);
            this.readData("/ZZ1_UnitOfMeasure","unitOfMeasureModel","unitOfMeasureModel");
            this.readData("/ZZ1_GenItemCatGroup","genItemsModel","genItemsModel",[
                { path: "Language", operator: sap.ui.model.FilterOperator.EQ, value1: 'EN' }
            ]);
            that.getView().getModel("baseModel").setProperty("/common",true);
            

        },

        readData: function (sEntity, modelName, propertyName, filters) {
            that.getView().setBusy(true);
            var oDataModel = this.getOwnerComponent().getModel(modelName);
            var aFilters = [];
        
            if (filters && Array.isArray(filters)) {
                filters.forEach(function(filter) {
                    aFilters.push(new sap.ui.model.Filter({
                        path: filter.path,
                        operator: filter.operator,
                        value1: filter.value1
                    }));
                });
            }
        
            oDataModel.read(sEntity, {
                filters: aFilters,
                success: function (oData, oResponse) {
                    that.getView().getModel("baseModel").setProperty("/" + propertyName, oData.results);
                    that.getView().setBusy(false);
                },
                error: function (error) {
                    that.getView().setBusy(false);
                    MessageBox.error("Error in loading the Value Help")
                    
                }
            });
         
        },

        onChange:function(oEvent){
            var DescriptionValue = oEvent.getSource().getProperty("selectedKey");
            
            var path = oEvent.getSource().mBindingInfos.items.path.slice(1);
            var keyValueMap = {
                "materialTypeModel":"/MaterialTypeName",
                "divisionModel":"/DivisionName",
                "unitOfMeasureModel":"/UnitOfMeasureLongName",
                "materialGroupModel":"/MaterialGroupText",
                "genItemsModel":"/ItemCategoryGroupName",
                

            };
            that.getView().getModel("baseModel").setProperty(keyValueMap[path], DescriptionValue);
            
        },

        onSearch:function(oEvent){
            var sQuery = oEvent.mParameters.newValue;

            
            var aFilters = [];
            if (sQuery && sQuery.length > 0) {
                
                aFilters.push(new sap.ui.model.Filter("attributes/0/value", sap.ui.model.FilterOperator.Contains, sQuery));
            }

            var oList = this.byId("listId");
            var oBinding = oList.getBinding("items");
            oBinding.filter(aFilters);
        },


        OnSubmit: function (acs_token) {
            if (this.validateMandatoryFields()) {
                
            
            that.getView().setBusy(true);
            
            
            var oPayload = that.getPayload();
            var MaterialNumber = oPayload.request_no;
         
                var aData1 = jQuery.ajax({
                    type: "POST",
                    contentType: "application/json",
                    async: true,
                    headers: {
                        "X-CSRF-Token": acs_token
                    },
                    
                    url: that._getRuntimeBaseURL() + "/bpmworkflowruntime/workflow/rest/v1/workflow-instances",
                    data: JSON.stringify({
                        definitionId: "us10.ibs-portal-dev.materialcreation.materialMasterCreationMainProcess",
                        context: oPayload
                    }),
                    success:  function (odata, response, data, textStatus, jqXHR, oEvent) {
                        that.getView().setBusy(false);
                        MessageBox.success("Material Master Request " + '"' + MaterialNumber + '"' + " has been Initiated", {
                            actions: [MessageBox.Action.OK],
                            emphasizedAction: MessageBox.Action.OK,
                            onClose: function (sAction) {

                                if (sAction === "OK") {
                                    that.getView().setBusy(true);
                                    that.resetValueHelpFields();
                                    that.byId("SplitApp").to(that.createId("detail"));
                                    that.OnGetApi();

                                }

                            }
                        });
                      
                    },
                    error: function (error) {
                        that.getView().setBusy(false);
                        var errorMessage = "An error occurred.";
                        if (error?.responseJSON?.error?.details?.length > 0) {
                            errorMessage = error.responseJSON.error.details[0].message || errorMessage;
                        }
                        MessageBox.error(errorMessage);
                        that.resetValueHelpFields();

                        
                      
                    }
                });
            }
        },


        validateMandatoryFields: function () {
            var oView = this.getView();
            var bValid = true;
            var aErrors = [];

            var aMandatoryFields = [
                { id: "materialtype", label: "Material Type" },
                { id: "company", label: "Company" },
                { id: "plantInput", label: "Plant" },
                { id: "Mategrouprial", label: "Material Group" },
                { id: "basemeasure", label: "Unit Of Measure" },
                { id: "division", label: "Division" }
            ];

            aMandatoryFields.forEach(function (oField) {
                var oInput = oView.byId(oField.id);
                var sValue = oInput.getValue();
                if (!sValue) {
                    oInput.setValueState(ValueState.Error);
                    oInput.setValueStateText(oField.label + " is required.");
                    aErrors.push(oField.label + " is required.");
                    bValid = false;
                } else {
                    oInput.setValueState(ValueState.None);
                }
            });

            var oMessageStrip = oView.byId("messageStrip");
            if (!bValid) {
                oMessageStrip.setText(aErrors.join(", "));
                oMessageStrip.setVisible(true);
            } else {
                oMessageStrip.setVisible(false);
            }

            return bValid;
        },

        getPayload:function(){
            var company = that.getView().byId("company").getValue();
            var plant = that.getView().byId("plantInput").getValue();
            var MaterialType = that.getView().byId("materialtype").getValue();
            var Mategrouprial = that.getView().byId("Mategrouprial").getValue();
            var base_unit_of_measure = that.getView().byId("basemeasure").getValue();
            var division = that.getView().byId("division").getValue();
            var materialdescription = that.getView().byId("materialdescription").getValue();
            // var materiallongdescription = that.getView().byId("textarea").getValue();
            var Category = that.getView().byId("dimension").getValue();
            var genitem = that.getView().byId("gentitem").getValue();
            var materialName = that.getView().getModel("baseModel").getProperty("/MaterialTypeName");
            var CompanyName = that.getView().getModel("baseModel").getProperty("/CompanyCodeName");
            var PlantName = that.getView().getModel("baseModel").getProperty("/PlantName");
            var DivisionName = that.getView().getModel("baseModel").getProperty("/DivisionName");
            var UnitLongName = that.getView().getModel("baseModel").getProperty("/UnitOfMeasureLongName");
            var MateriallGroupText = that.getView().getModel("baseModel").getProperty("/MaterialGroupText");
            var genitemText = that.getView().getModel("baseModel").getProperty("/ItemCategoryGroupName");

            var MaterialNumber = that.formatDateTime(new Date());
            var oPayload = {

                "initiator": {
                    "MATERIAL_TYPE": MaterialType,
                    "PLANT": plant,
                    "COMPANY": company,
                    "MATERIAL_GROUP": Mategrouprial,
                    "MATERIAL_DESCRIPTION": materialdescription,
                    "BASE_UNIT_OF_MEASURE": base_unit_of_measure,
                    "CATEGORY": Category,
                    "DIVISION": division,
                    "MATERIAL_TYPE_NAME": materialName,
                    "PLANT_NAME": PlantName,
                    "COMPANY_NAME": CompanyName,
                    "MATERIAL_GROUP_TEXT": MateriallGroupText,
                    "UOM_LONG_NAME": UnitLongName,
                    "DIVISION_NAME": DivisionName,
                    "GEN_ITEM_CAT_GROUP": genitem,
                    "GEN_ITEM_CAT_GROUP_TEXT": genitemText,
                    "CATEGORY_TEXT": ""
                },
                "procure": {
                    "PURCHASING_GROUP": "",
                    "PO_UNIT_OF_MEASURE": "",
                    "PURCHASING_VALUE_KEY": "",
                    "GOOD_RECIEPT_PROCESSING_TIME": "",
                    "AUTOMATIC_PO_ALLOWED": false,
                    "ALTERNATIVE_UOM_TO_STOCKKEEPING": "",
                    "DENOMINATOR_CONVERSION_TO_BUOM": "",
                    "NUMERATOR_CONVERSION_TO_BUOM": "",
                    "INTERNATIONAL_ARTICLE_NUMBER": "",
                    "CATEGORY_OF_INTERNATION_ARTICLE_NO": "",
                    "LENGTH_UOM": "",
                    "WIDTH_UOM": "",
                    "HEIGHT_UOM": "",
                    "UNIT_OF_DIMENSION_LWM": "",
                    "VOLUME_UOM": "",
                    "VOLUME_UNIT_UOM": "",
                    "GROSS_WEIGHT_UOM": "",
                    "WEIGHT_UNIT_UOM": "",
                    "PURCHASING_GROUP_TEXT": "",
                    "PO_UNIT_OF_MEASURE_TEXT": "",
                    "PURCHASING_VALUE_KEY_TEXT": ""
                },
                "production_plant": {
                    "MRP_GROUP": "",
                    "ABC_INDICATOR": "",
                    "MRP_TYPE": "",
                    "MRP_CONTROLLER": "",
                    "REORDER_POINT": "",
                    "LOT_SIZING_PROC": "",
                    "MINIMUM_LOT_SIZE": "",
                    "MAXIMUM_LOT_SIZE": "",
                    "FIXED_LOT_SIZE": "",
                    "MAX_STOCK_LEVEL": "",
                    "ASSEMBLY_SCRAP_PERCENTAGE": "",
                    "ROUNDING_PROFILE": "",
                    "PROCUREMENT_TYPE": "",
                    "SPECIAL_PROCUREMENT_TYPE": "",
                    "INDICATOR_BACKFLUSH": "",
                    "STORAGE_LOCATION_FOR_EXTERNAL_PROC": "",
                    "PROD_STORAGE_LOCATION": "",
                    "STOCK_DETERMINATION_GROUP": "",
                    "SCHEDULING_MARGIN_KEY": "",
                    "SAFETY_STOCK": "",
                    "MINIMUM_SAFETY_STOCK": "",
                    "SAFETY_TIME_INDICATOR": "",
                    "PLANNING_STRATEGY_GROUP": "",
                    "DEPENDENT_REQUIREMENT_FOR_INDIVIDUAL": "",
                    "REPETATIVE_MANUFACTURING_ALLOWED": false,
                    "REPETATIVE_MANUFACTURING_PROFILE": "",
                    "MRP_GROUP_TEXT": "",
                    "ABC_INDICATOR_TEXT": "",
                    "MRP_TYPE_TEXT": "",
                    "MRP_CONTROLLER_TEXT": "",
                    "LOT_SIZING_PROCEDURE_TEXT": "",
                    "PROCUREMENT_TYPE_TEXT": "",
                    "SPECIAL_PROCUREMENT_TYPE_TEXT": "",
                    "INDICATOR_BACKFLUSH_TEXT": "",
                    "STORAGE_LOCATION_FOR_EXTERNAL_PROC_TEXT": "",
                    "PROD_STORAGE_LOCATION_TEXT": "",
                    "STOCK_DETERMINATION_GROUP_TEXT": "",
                    "SCHEDULING_MARGIN_KEY_TEXT": "",
                    "SAFETY_TIME_INDICATOR_TEXT": "",
                    "PLANNING_STRATEGY_GROUP_TEXT": "",
                    "CHECK_GROUP_FOR_AVAILABILITY_TEXT": "",
                    "DEPENDENT_REQUIREMENT_INDIVIDUAL_TEXT": "",
                    "REPETATIVE_MANUFACTURING_ALLOWED_TEXT": "",
                    "REPETATIVE_MANUFACTURING_PROFILE_TEXT": "",
                    "CHECK_GROUP_FOR_AVAILABILTIY": ""
                },
                "store": {
                    "STORAGE_LOCATION": "",
                    "STORAGE_BIN": "",
                    "MAXIMUM_STORAGE_PERIOD": "",
                    "TIME_UNIT": "",
                    "BATCH_MGMT_REQUIRE_INDICATOR":false,
                    "STORAGE_LOCATION_TEXT": "",
                    "STORAGE_BIN_TEXT": "",
                    "TIME_UNIT_TEXT": "",
                    "BATCH_MGMT_REQUIRE_INDICATOR_TEXT": ""
                },
                "quality": {
                    "CATLOG_PROFILE": "",
                    "QM_IN_PROC_ACTIVE": false,
                    "HANDLING_UNIT_TYPE": "",
                    "INSPECTION_TYPE_MATERIAL_COMBINATION_IS_ACTIVE":"",
                    "MINIMUM_REMAINING_SHELF_LIFE": "",
                    "TOTAL_SHELF_LIFE": "",
                    "PERIOD_INDICATOR_SLED": "",
                    "MINIMUM_REMAINING_SHELF_LIFE_TEXT": "",
                    "TOTAL_SHELF_LIFE_TEXT": "",
                    "PERIOD_INDICATOR_SLED_TEXT": "",
                    "INSPECTION_SETUP": "",
                    "INSPECTION_TYPE_MATERIAL_COMBINATION_IS_ACTIVE_B":false
                },
                "finance": {
                    "CONTROL_CODE": "",
                    "PROFIT_CENTER": "",
                    "VALUATION_TYPE": "",
                    "VALUATION_CATEGORY": "",
                    "VALUATION_CLASS": "",
                    "PRICE_CONTROL_INDICATOR": "",
                    "MOVING_AVG_PRICE_PER_PERIODIC_UNIT_PRICE": "",
                    "PRICE_UNIT": "",
                    "FUTURE_PRICE": "",
                    "ORIGIN_OF_MATERIAL": "",
                    "MATERIAL_COST_WITH_QUANTITY_STRUCTURE": "",
                    "MATERIAL_RELATED_ORIGIN": "",
                    "FUTURE_PLANNED_PRICE_1": "",
                    "DATE_FROM_FUTURE_PLAN1_VALID": "",
                    "FUTURE_PLANNED_PRICE_2": "",
                    "DATE_FROM_FUTURE_PLAN2_VALID": "",
                    "DEPARTURE_COUNTRY_GOODS_SENT": "",
                    "CONTROL_CODE_TEXT": "",
                    "DEPARTURE_COUNTRY_GOODS_SENT_TEXT": "",
                    "PROFIT_CENTER_TEXT": "",
                    "VALUATION_TYPE_TEXT": "",
                    "VALUATION_CATEGORY_TEXT": "",
                    "VALUATION_CLASS_TEXT": "",
                    "PRICE_CONTROL_INDICATOR_TEXT": "",
                    "to_SalesText": {
                        "results": [
                            {
                                "Product": "",
                                "Country_Text": "",
                                "TaxCategory_Text": "",
                                "TaxClassification_Text": ""
                            }
                        ]
                    },
                    "to_SalesTax": {
                        "results": [
                            {
                                "country": "",
                                "TaxCategory": "",
                                "TaxClassification": "",
                                "Product": ""
                            }
                        ]
                    }
                },
                "sales_marketing": {
                    "SALES_ORGANIZATION": "",
                    "DISTRIBUTION_CHANNEL": "",
                    "SALES_UNIT": "",
                    "DELIVERING_PLANT": "",
                    "CASH_DISCOUNT_INDICATOR": false,
                    "MIN_ORDER_QUANTITY_BUOM": "",
                    "MIN_DELIVERY_QUANTITY": "",
                    "DELIVERY_UNIT": "",
                    "UOM_DELIVERY_UNIT": "",
                    "ROUNDING_PROFILE": "",
                    "MATERIAL_STATISTIC_GROUP": "",
                    "ITEM_CATEGORY_GROUP": "",
                    "PRICING_REFERENCE_MATERIAL": "",
                    "MATERIAL_PRICE_GROUP": "",
                    "ACCOUNT_ASSIGNMENT_GROUP": "",
                    "COMISSION_GROUP": "",
                    "MATERIAL_GROUP_1": "",
                    "MATERIAL_GROUP_2": "",
                    "MATERIAL_GROUP_3": "",
                    "MATERIAL_GROUP_4": "",
                    "MATERIAL_GROUP_5": "",
                    "TRANSPORTATION_GROUP": "",
                    "LOADING_GROUP": "",
                    "SALES_ORGANIZATION_TEXT": "",
                    "DISTRIBUTION_CHANNEL_TEXT": "",
                    "SALES_UNIT_TEXT": "",
                    "DELIVERING_PLANT_TEXT": "",
                    "UOM_DELIVERY_UNIT_TEXT": "",
                    "ROUNDING_PROFILE_TEXT": "",
                    "MATERIAL_STATISTIC_GROUP_TEXT": "",
                    "ITEM_CATEGORY_GROUP_TEXT": "",
                    "PRICING_REFERENCE_MATERIAL_TEXT": "",
                    "MATERIAL_PRICE_GROUP_TEXT": "",
                    "ACCOUNT_ASSIGNMENT_GROUP_TEXT": "",
                    "COMISSION_GROUP_TEXT": "",
                    "MATERIAL_GROUP_1_TEXT": "",
                    "MATERIAL_GROUP_2_TEXT": "",
                    "MATERIAL_GROUP_3_TEXT": "",
                    "MATERIAL_GROUP_4_TEXT": "",
                    "MATERIAL_GROUP_5_TEXT": "",
                    "TRANSPORTATION_GROUP_TEXT": "",
                    "LOADING_GROUP_TEXT": ""
                },
                "levels": {
                    "LEVEL_1": "",
                    "LEVEL_2": "",
                    "LEVEL_3": "",
                    "LEVEL_4": "",
                    "LEVEL_5": "",
                    "MAX_LEVEL": "",
                    "LEVEL_NAME": "",
                    "LEVEL_COUNT": "",
                    "NA_LEVEL": ""
                },
                "request_no": MaterialNumber
            
            };
            return oPayload;
        },

        formatDateTime: function (date) {
            

            var oDateFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({ pattern: "yyyyMMddHHmmss" });
            var formattedDate = oDateFormat.format(new Date(date));
            return formattedDate;
        },

        getXCSRFToken: function(){
            jQuery.ajax({
                type: "GET",
                contentType: "application/xml",
                url: that._getRuntimeBaseURL() + "/bpmworkflowruntime/public/spa/commons/v1/xsrf-token",
                method: "GET",
                async: false,
                headers: {
                    "X-CSRF-Token": "Fetch"
                },
                success: function (odata, response, data, textStatus, jqXHR) {
                 
                    var acs_token = data.getResponseHeader("X-CSRF-Token");
                    that.OnSubmit(acs_token);
                },
                error: function (error) { 
                    that.getView().setBusy(false);
                 }

            });
        },

        resetValueHelpFields: function(){
            that.getView().byId("company").setValue("");
            that.getView().byId("gentitem").setValue("");
            that.getView().byId("plantInput").setValue("");
            that.getView().byId("materialtype").setValue("");
            that.getView().byId("Mategrouprial").setValue("");
            that.getView().byId("basemeasure").setValue("");
            that.getView().byId("division").setValue("");
            that.getView().byId("materialdescription").setValue("");
            that.getView().byId("textarea").setValue("");
            that.getView().byId("dimension").setValue("");
            that.getView().byId("Mdescription").setText("");
            that.getView().byId("plantdesc").setText("");
            that.getView().byId("companydesc").setText("");
            that.getView().byId("grouptextdesc").setText("");
            that.getView().byId("unitofmeasuredesc").setText("");
            that.getView().byId("divisiondesc").setText("");
            that.getView().byId("genttext").setText("");
        }
    

        
 



    });
});
