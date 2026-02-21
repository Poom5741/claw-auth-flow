migrate((app) => {
  let collection = new Collection({
    id: "cs_quests",
    name: "quests",
    type: "base",
    system: false,
    listRule: "",
    viewRule: "",
    createRule: null,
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
        id: "text_title",
        name: "title",
        type: "text",
        required: true,
        presentable: false,
        unique: false,
        options: {
          min: 1,
          max: 200,
          pattern: ""
        }
      },
      {
        system: false,
        id: "text_desc",
        name: "description",
        type: "text",
        required: true,
        presentable: false,
        unique: false,
        options: {
          min: 1,
          max: 1000,
          pattern: ""
        }
      },
      {
        system: false,
        id: "text_reward",
        name: "reward",
        type: "text",
        required: true,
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
        id: "bool_active",
        name: "active",
        type: "bool",
        required: true,
        presentable: false,
        unique: false,
        options: {}
      },
      {
        system: false,
        id: "num_cooldown",
        name: "cooldown_hours",
        type: "number",
        required: false,
        presentable: false,
        unique: false,
        options: {
          min: 0,
          max: null,
          noDecimal: true
        }
      }
    ],
    indexes: [],
    options: {}
  });
  
  return app.save(collection);
}, (app) => {
  let collection = app.findCollectionByNameOrId("quests");
  return app.delete(collection);
});
