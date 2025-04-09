sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Label",
    "sap/m/Input",
    "sap/ui/layout/form/SimpleForm",
    "sap/uxap/ObjectPageSection",
    "sap/uxap/ObjectPageSubSection",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/ui/core/BusyIndicator",
    "com/ibs/materialmastercreationforms/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Label, Input, SimpleForm, ObjectPageSection, ObjectPageSubSection, Fragment, JSONModel, MessageBox,BusyIndicator,formatter) {
        "use strict";
        var that = null;
        var plant = "", company="",materialType="";
        var countryflag;
        var levelName;

        return Controller.extend("com.ibs.materialmastercreationforms.controller.MyTaskUI", {
            formatter: formatter,
        onInit() {
            that = this;
            
			var oRouter = this.getOwnerComponent().getRouter().getRoute("RouteMyTaskUI");
			oRouter.attachPatternMatched(this.handleRouteMatched, this);

        },
        
        handleRouteMatched: function (oEvent) {
            that=this;
            var data = this.getOwnerComponent().getModel("context").getData();

            var oModel = new JSONModel(data);
            this.getView().setModel(oModel, "context");
            this.loadLevels(data);
            var baseModel = new JSONModel();
            this.getView().setModel(baseModel, "baseModel");
            countryflag = false;
            this.getUserData();
            

        },

        //Read purchasing group value help data
        readData: function (sEntity, modelName, propertyName, filter) {
            var that = this;
            var oDataModel1 = this.getOwnerComponent().getModel(modelName);
            var aFilters = [];
        
            if (filter) {
                aFilters.push(new sap.ui.model.Filter({
                    path: filter.path,
                    operator: filter.operator,
                    value1: filter.value1
                }));
            }
        
            return new Promise(function (resolve, reject) {
                oDataModel1.read(sEntity, {
                    filters: aFilters,
                    success: function (oData, oResponse) {
                        that.getView().getModel("baseModel").setProperty("/" + propertyName, oData.results);
                        resolve();
                    },
                    error: function (error) {
                        MessageBox.error("Error in loading the Value Help");
                        BusyIndicator.hide();
                        reject(error);
                    }
                });
            });
        },

        onChangePeriodInd:function(oEvent){
            var DescriptionValue = oEvent.getSource().getProperty("selectedKey");
            var selectedText = oEvent.getSource()._getSelectedItemText();
            that.getView().getModel("context").setProperty("/quality/PERIOD_INDICATOR_SLED_TEXT",  selectedText);
            that.getView().getModel("context").setProperty("/quality/PERIOD_INDICATOR_SLED", DescriptionValue);
        },

        onfinanceCountryChange:function(oEvent){
            var DescriptionValue = oEvent.getSource().getProperty("selectedKey");
            var selectedText = oEvent.getSource()._getSelectedItemText();
            that.getView().getModel("context").setProperty("/finance/COUNTRY_TEXT", DescriptionValue);
            that.getView().getModel("context").setProperty("/finance/COUNTRY",selectedText);
            debugger
            var country = that.getView().getModel("context").getProperty("/finance/COUNTRY");
            if(country === "IN"){
                countryflag = true;
                this.byId("controlCodeLabelId").setRequired(true);
            }else{
                this.byId("controlCodeLabelId").setRequired(false);   
            }
        },
        
        onBooleanValueChange:function(oEvent){
            var selectedText = oEvent.getSource()._getSelectedItemText();
            var path = oEvent.getSource().mBindingInfos.selectedKey.parts[0].path;
 
            that.getView().getModel("context").setProperty(path, selectedText === "Yes" ? true : false);
            
        },

        onBooleanValueChangeFinance:function(oEvent){
            var selectedText = oEvent.getSource()._getSelectedItemText();
            var path = oEvent.getSource().mBindingInfos.selectedKey.parts[0].path;
 
            that.getView().getModel("context").setProperty(path, selectedText === "Yes" ? "true" : "false");
            
        },

        formatBooleanComboboxValue:function(levelName){
            
            const model = that.getView().getModel("context");
             
            if(levelName === "SALES_MARKETING"){
                model.setProperty("/sales_marketing/CASH_DISCOUNT_INDICATOR", false);
            }
            else if(levelName === "PRODUCTION"){
                model.setProperty("/production_plant/REPETATIVE_MANUFACTURING_ALLOWED", false);
            }
            else if(levelName === "PROCUREMENT"){
                model.setProperty("/procurement/AUTOMATIC_PO_ALLOWED", false);
            }
            else if(levelName === "STORE"){
                model.setProperty("/store/BATCH_MGMT_REQUIRE_INDICATOR", false);
            }
            else if(levelName === "QUALITY"){
                model.setProperty("/quality/QM_IN_PROC_ACTIVE", false);
                model.setProperty("/quality/INSPECTION_TYPE_MATERIAL_COMBINATION_IS_ACTIVE_B", false);
            }

            if(levelName === "FINANCE"){
                model.setProperty("/finance/MATERIAL_COST_WITH_QUANTITY_STRUCTURE", "true");
                model.setProperty("/finance/MATERIAL_RELATED_ORIGIN", "true");
                model.setProperty("/finance/PRICE_UNIT", "1");
                model.getData().finance.to_SalesTax.results.splice(0,1);
                model.getData().finance.to_SalesText.results.splice(0,1);
            }
            
        },

        onChange:function(oEvent){
            var DescriptionValue = oEvent.getSource().getProperty("selectedKey");
            var selectedText = oEvent.getSource()._getSelectedItemText();
            var path = oEvent.getSource().mBindingInfos.items.path.slice(1);
            var keyValueMap = {
                "unitMeasure":"/procurement/PO_UNIT_OF_MEASURE",
                "pgName":"/procurement/PURCHASING_GROUP",
                "proccesingValue":"/procurement/PURCHASING_VALUE_KEY",
                "storageLocation":"/store/STORAGE_LOCATION",
                "storeTimeUnit":"/store/TIME_UNIT",
                "storeIndicator":"/store/BATCH_MGMT_REQUIRE_INDICATOR",
                "mrpGroup":"/production_plant/MRP_GROUP",
                "abcIndicator":"/production_plant/ABC_INDICATOR",
                "mrpType":"/production_plant/MRP_TYPE",
                "mrpController":"/production_plant/MRP_CONTROLLER",
                "mrpLotSize":"/production_plant/LOT_SIZING_PROC",
                "productionProcurementType":"/production_plant/PROCUREMENT_TYPE",
                "backflush":"/production_plant/INDICATOR_BACKFLUSH",
                "stockDeterminationGroup":"/production_plant/STOCK_DETERMINATION_GROUP",
                "productionStorageLocation":"/production_plant/PROD_STORAGE_LOCATION",
                "defaulStorageLocation":"/production_plant/STORAGE_LOCATION_FOR_EXTERNAL_PROC",
                "salesOrganiztion":"/sales_marketing/SALES_ORGANIZATION",
                "distributionChannel":"/sales_marketing/DISTRIBUTION_CHANNEL",
                "salesUnitMeasure":"/sales_marketing/SALES_UNIT",
                "plantModel":"/sales_marketing/DELIVERING_PLANT",
                "deliveryUnitMeasure":"/sales_marketing/UOM_DELIVERY_UNIT",
                "materialstatistics":"/sales_marketing/MATERIAL_STATISTIC_GROUP",
                "materialPricing":"/sales_marketing/MATERIAL_PRICE_GROUP",
                "accountAssignmentGroup":"/sales_marketing/ACCOUNT_ASSIGNMENT_GROUP",
                "commisionGroup":"/sales_marketing/COMMISSION_GROUP",
                "materialGroup1":"/sales_marketing/MATERIAL_GROUP_1",
                "materialGroup2":"/sales_marketing/MATERIAL_GROUP_2",
                "materialGroup3":"/sales_marketing/MATERIAL_GROUP_3",
                "materialGroup4":"/sales_marketing/MATERIAL_GROUP_4",
                "materialGroup5":"/sales_marketing/MATERIAL_GROUP_5",
                "transportationGroup":"/sales_marketing/TRANSPORTATION_GROUP",
                "loadingGroup":"/sales_marketing/LOADING_GROUP",
                "companyCountry":"/finance/COUNTRY",
                "controlCode":"/finance/CONTROL_CODE",
                "profitCenter":"/finance/PROFIT_CENTER",
                "valuationCategory":"/finance/VALUATION_CATEGORY",
                "valuationType":"/finance/VALUATION_TYPE",
                "valuationClass":"/finance/VALUATION_CLASS",
                "priceControl":"/finance/PRICE_CONTROL_INDICATOR",
                "inspectionType":"/quality/INSPECTION_SETUP",
                "alternativeUnitMeasure":"/procurement/ALTERNATIVE_UOM_TO_STOCKKEEPING",
                "weightUnitModel":"/procurement/WEIGHT_UNIT_UOM",
                "volumeUnitModel":"/procurement/VOLUME_UNIT_UOM",
                "genItemCatModel":"/sales_marketing/ITEM_CATEGORY_GROUP",
                "specialProcurementType":"/production_plant/SPECIAL_PROCUREMENT_TYPE",
                "schedulingMKey":"/production_plant/SCHEDULING_MARGIN_KEY",
                "safetyTimeInd":"/production_plant/SAFETY_TIME_INDICATOR",
                "planningStatGroup":"/production_plant/PLANNING_STRATEGY_GROUP",
                "checkGroupAvl":"/production_plant/CHECK_GROUP_FOR_AVAILABILTIY_CHECK",
                "repetativeMProfile":"/production_plant/REPETATIVE_MANUFACTURING_PROFILE",
                
                


            };
            that.getView().getModel("context").setProperty(keyValueMap[path],  selectedText);
            that.getView().getModel("context").setProperty(keyValueMap[path] + "_TEXT", DescriptionValue);
            
        },

        checkValidation:function(oEvent){
            if(levelName === "PROCUREMENT") {
                // Procurement
                var temp = that.getView().getModel("context").getProperty("/procurement/PURCHASING_GROUP");
                if(temp !== ""){
                    return true;
                }
                
            } else if(levelName === "STORE") {
                // Store
                var temp = that.getView().getModel("context").getProperty("/store/STORAGE_LOCATION");
                var temp2 = that.getView().getModel("context").getProperty("/store/BATCH_MGMT_REQUIRE_INDICATOR");
                if(temp !== "" && temp2 !== "" ){
                    return true;
                }
               
            } else if(levelName === "PRODUCTION") {
                // Production plant
                return true;
            }
            else if(levelName === "SALES_MARKETING") {
                // SALES_MARKETING
                var temp1 = that.getView().getModel("context").getProperty("/sales_marketing/SALES_ORGANIZATION");
                var temp2 = that.getView().getModel("context").getProperty("/sales_marketing/DISTRIBUTION_CHANNEL");
                var temp3 = that.getView().getModel("context").getProperty("/sales_marketing/ACCOUNT_ASSIGNMENT_GROUP");
                if(temp1 !== "" && temp2 !== "" && temp3 !== ""){
                    return true;
                }
               
            }
            else if(levelName === "FINANCE") {
                // finance
                var len = that.getView().getModel("context").getData().finance.to_SalesText.results.length
                for(var i=0;i<len;i++){
                    delete that.getView().getModel("context").getData().finance.to_SalesText.results[i].taxClassifications
                    delete that.getView().getModel("context").getData().finance.to_SalesText.results[i].TaxClassification
                }
                var temp = that.getView().getModel("context").getProperty("/finance/CONTROL_CODE");
                var salesOrg = that.getView().getModel("context").getProperty("/sales_marketing/SALES_ORGANIZATION");
                if(salesOrg !== ""){
                    var country =  that.getView().getModel("context").getProperty("/finance/to_SalesTax/results/0/Country");
                    if(country === "" || country === undefined){
                        MessageBox.error("Please fill the Departure Country, Tax Category, Tax Classification"); 
                    }
                    else if(countryflag){
                        if(temp !== ""){
                            return true;
                        }else{
                            MessageBox.error("Please fill all the mandatory fields");
                        }
                    }else { 
                        return true 
                    }
                }
                else if(countryflag){
                    if(temp !== ""){
                        return true;
                    }else{
                        MessageBox.error("Please fill all the mandatory fields");
                    }
                }else { 
                    return true 
                }
                
            }
            // else if(levelName === "QUALITY") {
            //     var temp1 = that.getView().getModel("context").getProperty("/quality/MINIMUM_REMAINING_SHELF_LIFE");
            //     var temp2 = that.getView().getModel("context").getProperty("/quality/TOTAL_SHELF_LIFE");
            //     var temp3 = that.getView().getModel("context").getProperty("/quality/PERIOD_INDICATOR_SLED_TEXT");
            //     if(temp1 !== "" && temp2 !== "" && temp3 !== ""){
            //         return true;
            //     }
                   
            // }
        },

        onAddItem: function () {
			var oView = this.getView();

			// Get selected values
			var oCountryComboBox = oView.byId("countryId");
			var oTaxCategoryComboBox = oView.byId("taxCategoryId");
			var oTaxClassificationComboBox = oView.byId("taxClassificationId");
            
            var sCountryKey = oCountryComboBox.getSelectedKey();
			var sTaxCategoryKey = oTaxCategoryComboBox.getSelectedKey();
            var sTaxClassification = oTaxClassificationComboBox.getValue();
            if(sCountryKey === "" || sTaxCategoryKey === "" || sTaxClassification === ""){
                MessageBox.error("Please fill all the three fields to Add a Row");
            }
            else{
                var sCountryText = oCountryComboBox.getSelectedItem().getText();
                var sTaxCategoryText = oTaxCategoryComboBox.getSelectedItem().getText();
                

                var oNewTextEntry = {
                    Country_Text: sCountryKey,
                    TaxCategory_Text: sTaxCategoryKey,
                    TaxClassification_Text: sTaxClassification,
                    Product:""
                };

                var oNewCodeEntry = {
                    Country: sCountryText,
                    TaxCategory: sTaxCategoryText,
                    TaxClassification: sTaxClassification,
                    Product:""
                };

                var oModel = oView.getModel("context");

                var oTextData = oModel.getProperty("/finance/to_SalesText/results");
                oTextData.push(oNewTextEntry);
                oModel.setProperty("/finance/to_SalesText/results", oTextData);

                var oCodeData = oModel.getProperty("/finance/to_SalesTax/results");
                oCodeData.push(oNewCodeEntry);
                oModel.setProperty("/finance/to_SalesTax/results", oCodeData);

                oCountryComboBox.setSelectedKey("");
                oTaxCategoryComboBox.setSelectedKey("");
                oTaxClassificationComboBox.setValue("");
            }
		},

        onDateChange: function (oEvent) {
            var oDatePicker = oEvent.getSource();
            var sPath = oDatePicker.getBinding("value").getPath();
            var oModel = this.getView().getModel("context");
    
            var oDate = oDatePicker.getDateValue();  
            if (oDate) {
                var iTime = oDate.getTime();
                var sFormattedDate = "\/Date(" + iTime + ")\/";

                oModel.setProperty(sPath , sFormattedDate);
            } else {
                console.error("Invalid date value:", oDate);
            }
        },

        onSalesOrgChange:function(oEvent){
            var DescriptionValue = oEvent.getSource().getProperty("selectedKey");
            var selectedText = oEvent.getSource()._getSelectedItemText();

            that.getView().getModel("context").setProperty("/sales_marketing/SALES_ORGANIZATION",  selectedText);
            that.getView().getModel("context").setProperty("/sales_marketing/SALES_ORGANIZATION_TEXT", DescriptionValue);
            var oModel1 = this.getOwnerComponent().getModel("distributionChannel");
            var aFilters = [];
        
            if (filter) {
                aFilters.push(new sap.ui.model.Filter({
                    path: "SalesOrganization",
                    operator: "EQ",
                    value1: selectedText
                }));
            }
        
            oModel1.read(sEntity, {
                filters: aFilters,
                success: function (oData, oResponse) {
                    that.getView().getModel("baseModel").setProperty("/distributionChannel" , oData.results);
                    
                },
                error: function (error) {
                    MessageBox.error("Error in loading the Value Help");
                    BusyIndicator.hide();
                    
                }
            });
            
        },

        onDCountryChange:function(oEvent){
            var newValue = oEvent.mParameters.value;
            var countryName = oEvent.getSource().getSelectedKey();
            this.readTaxData("/Z_TaxCategory", "taxCategory", "taxCategory",{
                path: "Country",
                operator: "EQ",
                value1: newValue
            },countryName)
        },

        readTaxData:function(sEntity, modelName, propertyName, filter,countryName) {
            var oDataModel1 = this.getOwnerComponent().getModel(modelName);
            var aFilters = [];
        
            if (filter) {
                aFilters.push(new sap.ui.model.Filter({
                    path: filter.path,
                    operator: filter.operator,
                    value1: filter.value1
                }));
            }
    
            oDataModel1.read(sEntity, {
                filters: aFilters,
                success: function (oData, oResponse) {
                    var aResults = oData.results.map(function(item) {
                        return {
                            Country: item.Country,
                            TaxCategory: item.ProductSalesTaxCategory,
                            TaxClassification: "",
                            Product:""
                        };
                    });
            
                
                    that.getView().getModel("context").setProperty("/finance/to_SalesTax/results", aResults);

                    var bResults = oData.results.map(function(item) {
                        return {
                            Country_Text: countryName + " (" + item.Country + ")",
                            TaxCategory_Text: item.ConditionTypeName +" (" + item.ProductSalesTaxCategory +")",
                            TaxClassification_Text: "",
                            Product:""
                        };
                    });
                    that.getView().getModel("context").setProperty("/finance/to_SalesText/results", bResults);
                    
                    aResults.forEach(function(item, index) {
                        that._fetchAndBindTaxClassification(item.TaxCategory, index);
                    });                   
                    
                },
                error: function (error) {
                    MessageBox.error("Error in loading the Tax Category Data");
                    BusyIndicator.hide();
                
                }
            });
           
        },

        _fetchAndBindTaxClassification: function(sTaxCategory, iIndex) {
            var oModel = this.getView().getModel("context");
            this.getOwnerComponent().getModel("taxClassificationModel").read("/Z_TaxClassification", {
                filters: [new sap.ui.model.Filter("TaxClassificationCategory", "EQ", sTaxCategory)],
                success: function(oData) {
                    oModel.setProperty("/finance/to_SalesText/results/" + iIndex + "/taxClassifications", oData.results.map(function(item) {
                        return {
                            key: item.TaxClassification,
                            text: item.TaxClassificationName
                        };
                    }));
                },
                error: function(error) {
                    MessageBox.error("Error in loading the Tax Classification Data");
                }
            });
        },

        onTaxClassificationChange: function(oEvent) {
            var oSelectedItem = oEvent.getSource().getSelectedItem();
            var sKey = oSelectedItem.getKey();
            var sText = oSelectedItem.getText();
        
            // Update the context model with the selected value
            var oContextModel = this.getView().getModel("context");
            var sPath = oEvent.getSource().getBindingContext("context").getPath();
            oContextModel.getProperty(sPath).TaxClassification_Text = sText + " (" + sKey + ")";
            sPath = sPath.replace("to_SalesText","to_SalesTax")
            oContextModel.getProperty(sPath).TaxClassification = sKey;
        },
        
        
        loadLevels: async function (jobj) {
            BusyIndicator.show(0);
            var keyValueMap = {
                "FINANCE": "Finance",
                "SALES_MARKETING": "Sales Marketing",
                "PRODUCTION": "Production Plant",
                "QUALITY": "Quality",
                "PROCUREMENT": "Procurement",
                "STORE" : "Store"
            };
            plant = jobj.initiator.PLANT;
            company = jobj.initiator.COMPANY;
            materialType = jobj.initiator.MATERIAL_TYPE;
            var levels = jobj['levels'];
            var level1 = levels.LEVEL_1,
                level2 = levels.LEVEL_2,
                level3 = levels.LEVEL_3,
                level4 = levels.LEVEL_4,
                level5 = levels.LEVEL_5;
                levelName = levels.LEVEL_NAME;
            this.formatBooleanComboboxValue(levelName);
            await this.loadDataOfValueHelps(levelName);
            var sBaseFragmentFilePath = "com.ibs.materialmastercreationforms.view.Fragment.";
            var oObjectPageLayout = this.byId("objectPageLayout");
            var sFragName = "";
            var sections = oObjectPageLayout.getSections();
            for (var j = 0; j < sections.length; j++) {
                oObjectPageLayout.removeSection(sections[j]);
                sections[j].destroy();
            }
            var levelArray = [level1, level2, level3, level4, level5];
            this.loadInitiatior();
            for (var i = 0; i < levelArray.length; i++) {

                if (levelArray[i] === levelName) {
                    var oSubSection = new ObjectPageSubSection();
                    var sFragPath = sBaseFragmentFilePath + levelArray[i];
                    this.getView().getModel("context").setProperty("/" + levelArray[i] + "", true);
                    this._loadFragment(sFragPath, oSubSection);
                    var title = keyValueMap[levelArray[i]];

                    var oSection = new ObjectPageSection({
                        title: title,
                        subSections: [oSubSection],
                        visible: true,

                    });
                    oObjectPageLayout.addSection(oSection);
                    BusyIndicator.hide();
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

        loadDataOfValueHelps: function(levelName){
            var promises = [];

            if (levelName === "PROCUREMENT") {
                // Procurement
                promises.push(this.readData("/ZZ1_PurchasingGroup", "purchaseGroup", "pgName"));
                promises.push(this.readData("/ZZ1_UnitOfMeasure", "unitMeasure", "unitMeasure"));
                promises.push(this.readData("/Z_Purgvalkey", "purchasingValueKey", "proccesingValue"));
                promises.push(this.readData("/ZZ1_VolumeUnit", "volumeUnitModel", "volumeUnitModel"));
                promises.push(this.readData("/ZZ1_WEIGHTUNIT", "weightUnitModel", "weightUnitModel"));
                promises.push(this.readData("/ZZ1_UnitOfMeasure", "unitMeasure", "alternativeUnitMeasure"));
            
            } else if (levelName === "STORE") {
                // Store
                promises.push(this.readData("/ZZ1_StorageLocation", "storageLocation", "storageLocation", {
                    path: "Plant",
                    operator: "EQ",
                    value1: plant
                }));
                promises.push(this.readData("/ZZ1_TimeUnit", "storeTimeUnit", "storeTimeUnit"));
            
            } else if (levelName === "PRODUCTION") {
                // Production plant
                promises.push(this.readData("/ZZ1_MRPGroup", "mrpGroup", "mrpGroup", {
                    path: "MRPPlant",
                    operator: "EQ",
                    value1: plant
                }));
                promises.push(this.readData("/ZZ1_ABCIndicator", "abcIndicator", "abcIndicator"));
                promises.push(this.readData("/ZZ1_MRPType", "mrpType", "mrpType"));
                promises.push(this.readData("/ZZ1_MRPController", "mrpController", "mrpController", {
                    path: "Plant",
                    operator: "EQ",
                    value1: plant
                }));
                promises.push(this.readData("/ZZ1_I_MRPLotSizingProcedur", "mrpLotSize", "mrpLotSize"));
                promises.push(this.readData("/ZZ1_ProcurementType", "productionProcurementType", "productionProcurementType"));
                promises.push(this.readData("/ZZ1_Backflush", "backflush", "backflush"));
                promises.push(this.readData("/ZZ1_Stockdeterminationgrou", "stockDeterminationGroup", "stockDeterminationGroup", {
                    path: "Plant",
                    operator: "EQ",
                    value1: plant
                }));
                promises.push(this.readData("/ZZ1_StorageLocation", "storageLocation", "productionStorageLocation", {
                    path: "Plant",
                    operator: "EQ",
                    value1: plant
                }));
                promises.push(this.readData("/ZZ1_StorageLocation", "storageLocation", "defaulStorageLocation", {
                    path: "Plant",
                    operator: "EQ",
                    value1: plant
                }));
                promises.push(this.readData("/ZZ1_SpecialProcurementType", "specialProcurementType", "specialProcurementType", {
                    path: "Plant",
                    operator: "EQ",
                    value1: plant
                }));
                promises.push(this.readData("/ZZ1_SchedulingMarginKey", "schedulingMKey", "schedulingMKey", {
                    path: "Plant",
                    operator: "EQ",
                    value1: plant
                }));   
                promises.push(this.readData("/ZZ1_SafetyTimeIndicator", "safetyTimeInd", "safetyTimeInd"));    
                promises.push(this.readData("/ZZ1_PlanningStrategyGroup", "planningStatGroup", "planningStatGroup"));    
                promises.push(this.readData("/ZZ1_CheckGrpforAvailabilit", "checkGroupAvl", "checkGroupAvl"));    
                promises.push(this.readData("/ZZ1_RepetitiveManufacturin", "repetativeMProfile", "repetativeMProfile",{
                    path: "Language",
                    operator: "EQ",
                    value1: "EN"
                }));    
            }
            else if(levelName === "SALES_MARKETING") {
                // SALES_MARKETING
                promises.push(this.readData("/ZZ1_SalesOrganization", "salesOrganiztion", "salesOrganiztion", {
                    path: "CompanyCode",
                    operator: "EQ",
                    value1: company
                }));
                //promises.push(this.readData("/ZZ1_DistributionChannel", "distributionChannel", "distributionChannel"));
                promises.push(this.readData("/ZZ1_UnitOfMeasure", "unitMeasure", "salesUnitMeasure"));
                promises.push(this.readData("/ZZ1_UnitOfMeasure", "unitMeasure", "deliveryUnitMeasure"));
                promises.push(this.readData("/ZZ1_ValuationArea", "plantModel", "plantModel", {
                    path: "CompanyCode",
                    operator: "EQ",
                    value1: company
                }));
                promises.push(this.readData("/ZZ1_MaterialStatisticsGrou", "materialstatistics", "materialstatistics"));
                promises.push(this.readData("/ZZ1_MaterialPricingGroup", "materialPricing", "materialPricing"));
                promises.push(this.readData("/ZZ1_AccountAssignmentGroup", "accountAssignmentGroup", "accountAssignmentGroup"));
                promises.push(this.readData("/ZZ1_MaterialCommissionGrou", "commisionGroup", "commisionGroup"));
                promises.push(this.readData("/ZZ1_AddMaterialGroup1", "materialGroup1", "materialGroup1"));
                promises.push(this.readData("/ZZ1_AddMaterialGroup2", "materialGroup2", "materialGroup2"));
                promises.push(this.readData("/ZZ1_AddMaterialGroup3", "materialGroup3", "materialGroup3"));
                promises.push(this.readData("/ZZ1_AddMaterialGroup4", "materialGroup4", "materialGroup4"));
                promises.push(this.readData("/ZZ1_AddMaterialGroup5", "materialGroup5", "materialGroup5"));
                promises.push(this.readData("/ZZ1_TransportationGroup", "transportationGroup", "transportationGroup"));
                promises.push(this.readData("/ZZ1_LOADINGGROUP", "loadingGroup", "loadingGroup"));
                promises.push(this.readData("/ZZ1_GenItemCatGroup", "genItemCatModel", "genItemCatModel", {
                    path: "Language",
                    operator: "EQ",
                    value1: "EN"
                }));
            }
            else if(levelName === "FINANCE") {
                // finance
                promises.push(this.readData("/ZZ1_Country", "countryCDS", "countryCDS"));
                promises.push(this.readData("/ZZ1_CompanyCountry", "companyCountry", "companyCountry", {
                    path: "CompanyCode",
                    operator: "EQ",
                    value1: company
                }));
                promises.push(this.readData("/ZZ1_ControlCode", "controlCode", "controlCode"));
                promises.push(this.readData("/ZZ1_ProfitCenter", "profitCenter", "profitCenter", {
                    path: "ControllingArea",
                    operator: "EQ",
                    value1: company
                }));
                promises.push(this.readData("/ZZ1_ValuationCategory", "valuationCategory", "valuationCategory"));
                promises.push(this.readData("/ZZ1_ValuationType", "valuationType", "valuationType"));
                promises.push(this.readData("/ZZ1_ValuationClass", "valuationClass", "valuationClass", {
                    path: "MaterialType",
                    operator: "EQ",
                    value1: materialType
                }));
                promises.push(this.readData("/ZZ1_PriceControlIndicator", "priceControl", "priceControl"));
                //promises.push(this.readData("/Z_TaxCategory", "taxCategory", "taxCategory"));
                
            }
            else if(levelName === "QUALITY") {
                // QUALITY
                promises.push(this.readData("/ZZ1_InspectionType", "inspectionType", "inspectionType"));
                
            }

            return Promise.all(promises);        

        },

        loadInitiatior: function () {
            var sFragPath = "com.ibs.materialmastercreationforms.view.Fragment.initiator";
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
                url: appModulePath + "/bpmworkflowruntime/public/workflow/rest/v1/workflow-instances?$orderby=startedAt%20desc&$top=1000&$inlinecount=allpages&$expand=attributes&definitionId=us10.ibs-portal-dev.materialcreation.materialMasterCreationMainProcess&status=RUNNING&startedBy=" + userEmail,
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
                    MessageBox.error("Error while loading User detail and Creation Date");
                 }

            });
        },
        
    });
});
