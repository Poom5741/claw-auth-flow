migrate((app) => {
  let collection = new Collection({
    id: "cs_agents",
    name: "agents",
    type: "base",
    system: false,
    listRule: "",
    viewRule: "",
    createRule: "",
    updateRule: null,
    deleteRule: null,
    fields: [
      {
        autogeneratePattern: "[a-z0-9]{15}",
        hidden: false,
        id: "text3208210256",
        max: 15,
        min: 15,
        name: "id",
        pattern: "^[a-z0-9]+$",
        presentable: false,
        primaryKey: true,
        required: true,
        system: true,
        type: "text"
      },
      {
        system: false,
        id: "text_name",
        name: "agent_name",
        type: "text",
        required: true,
        presentable: false,
        unique: false,
        options: {
          min: 1,
          max: 100,
          pattern: ""
        }
      },
      {
        system: false,
        id: "text_wallet",
        name: "wallet_address",
        type: "text",
        required: true,
        presentable: false,
        unique: false,
        options: {
          min: 42,
          max: 42,
          pattern: ""
        }
      },
      {
        system: false,
        id: "email_owner",
        name: "owner_email",
        type: "email",
        required: true,
        presentable: false,
        unique: false,
        options: {
          exceptDomains: null,
          onlyDomains: null
        }
      },
      {
        system: false,
        id: "select_status",
        name: "status",
        type: "select",
        required: true,
        presentable: false,
        unique: false,
        options: {
          maxSelect: 1,
          values: ["pending", "verified"]
        },
        values: ["pending", "verified"]
      },
      {
        system: false,
        id: "text_keyhash",
        name: "api_key_hash",
        type: "text",
        required: false,
        presentable: false,
        unique: false,
        options: {
          min: null,
          max: null,
          pattern: ""
        }
      },
      {
        system: false,
        id: "text_token",
        name: "verify_token",
        type: "text",
        required: false,
        presentable: false,
        unique: false,
        options: {
          min: null,
          max: null,
          pattern: ""
        }
      },
      {
        system: false,
        id: "date_expires",
        name: "verify_expires",
        type: "date",
        required: false,
        presentable: false,
        unique: false,
        options: {
          min: "",
          max: ""
        }
      },
      {
        system: false,
        id: "date_verified",
        name: "verified_at",
        type: "date",
        required: false,
        presentable: false,
        unique: false,
        options: {
          min: "",
          max: ""
        }
      }
    ],
    indexes: [],
    options: {}
  });
  
  return app.save(collection);
}, (app) => {
  let collection = app.findCollectionByNameOrId("agents");
  return app.delete(collection);
});
