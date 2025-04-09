sap.ui.define(
  [
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "com/ibs/materialmasterapprovalform/model/models",
    "com/ibs/materialmasterapprovalform/controller/MyTaskUI.controller",
  ],
  function (UIComponent, Device, models,AppController) {
    "use strict";

    return UIComponent.extend(
      "com.ibs.materialmasterapprovalform.Component",
      {
        metadata: {
          manifest: "json",
        },

        /**
         * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
         * @public
         * @override
         */
        init:async function () {
          // call the base component's init function
          UIComponent.prototype.init.apply(this, arguments);

          // set the device model
          this.setModel(models.createDeviceModel(), "device");

          await this.setTaskModels();

          const rejectOutcomeId = "reject";
          this.getInboxAPI().addAction(
              {
              action: rejectOutcomeId,
              label: "Reject",
              type: "reject",
              },
              function () {
              this.completeTask(false, rejectOutcomeId);
              },
              this
          );
          const approveOutcomeId = "approve";
          this.getInboxAPI().addAction(
              {
              action: approveOutcomeId,
              label: "Approve",
              type: "accept",
              },
              function () {
                  var oAppController = new AppController();
                  var temp = oAppController.checkDataValidation();
                  this.completeTask(true, approveOutcomeId);
              },
              this
          );

              // enable routing
              this.getRouter().initialize();
        },

        setTaskModels: async function () {
          // set the task model
          var startupParameters = this.getComponentData().startupParameters;
          this.setModel(startupParameters.taskModel, "task");
      
          // set the task context model
          var taskContextModel = new sap.ui.model.json.JSONModel();
          this.setModel(taskContextModel, "context");
  
          try {
              const response = await fetch(this._getTaskInstancesBaseURL() + "/context", {
                  method: "GET",
                  headers: {
                      "Content-Type": "application/json"
                  }
              });
              const data = await response.json();
              taskContextModel.setData(data);
              console.log("Context data loaded:", data); // Debug log
          } catch (error) {
              console.error("Error loading context data:", error); // Debug log
          }
         
      },

      _getTaskInstancesBaseURL: function () {
      return (
          this._getWorkflowRuntimeBaseURL() +
          "/task-instances/" +
          this.getTaskInstanceID()
      );
      },

      _getWorkflowRuntimeBaseURL: function () {  
        var ui5CloudService = this.getManifestEntry("/sap.cloud/service").replaceAll(".", "");  
        var ui5ApplicationName = this.getManifestEntry("/sap.app/id").replaceAll(".", "");  
        var appPath = `${ui5CloudService}.${ui5ApplicationName}`;
        return `/${appPath}/bpmworkflowruntime/v1`

      },

      getTaskInstanceID: function () {
      return this.getModel("task").getData().InstanceID;
      },

      getInboxAPI: function () {
      var startupParameters = this.getComponentData().startupParameters;
      return startupParameters.inboxAPI;
      },

      completeTask: function (approvalStatus, outcomeId) {
      this.getModel("context").setProperty("/approved", approvalStatus);
      this._patchTaskInstance(outcomeId);
      },

      _patchTaskInstance: function (outcomeId) {
      const context = this.getModel("context").getData();
      var data = {
          status: "COMPLETED",
          context: {...context, comment: context.comment || ''},
          decision: outcomeId
      };

      jQuery.ajax({
          url: `${this._getTaskInstancesBaseURL()}`,
          method: "PATCH",
          contentType: "application/json",
          async: true,
          data: JSON.stringify(data),
          headers: {
          "X-CSRF-Token": this._fetchToken(),
          },
      }).done(() => {
          this._refreshTaskList();
      })
      },

      _fetchToken: function () {
      var fetchedToken;

      jQuery.ajax({
          url: this._getWorkflowRuntimeBaseURL() + "/xsrf-token",
          method: "GET",
          async: false,
          headers: {
          "X-CSRF-Token": "Fetch",
          },
          success(result, xhr, data) {
          fetchedToken = data.getResponseHeader("X-CSRF-Token");
          },
      });
      return fetchedToken;
      },

      _refreshTaskList: function () {
      this.getInboxAPI().updateTask("NA", this.getTaskInstanceID());
      },
  }
  );
}
);