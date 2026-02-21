migrate((app) => {
  let collection = new Collection({
    id: "cs_completions",
    name: "quest_completions",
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
        id: "rel_agent",
        name: "agent_id",
        type: "relation",
        required: true,
        presentable: false,
        unique: false,
        collectionId: "cs_agents",
        options: {
          cascadeDelete: false,
          minSelect: null,
          maxSelect: 1,
          displayFields: null
        }
      },
      {
        system: false,
        id: "rel_quest",
        name: "quest_id",
        type: "relation",
        required: true,
        presentable: false,
        unique: false,
        collectionId: "cs_quests",
        options: {
          cascadeDelete: false,
          minSelect: null,
          maxSelect: 1,
          displayFields: null
        }
      },
      {
        system: false,
        id: "date_completed",
        name: "completed_at",
        type: "date",
        required: true,
        presentable: false,
        unique: false,
        options: {
          min: "",
          max: ""
        }
      },
      {
        system: false,
        id: "text_proof",
        name: "proof",
        type: "text",
        required: false,
        presentable: false,
        unique: false,
        options: {
          min: null,
          max: null,
          pattern: ""
        }
      }
    ],
    indexes: [],
    options: {}
  });
  
  return app.save(collection);
}, (app) => {
  let collection = app.findCollectionByNameOrId("quest_completions");
  return app.delete(collection);
});
