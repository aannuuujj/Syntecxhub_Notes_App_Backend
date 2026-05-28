const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema({
  title: String,
  content: String,

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },

  archived: {
    type: Boolean,
    default: false,
  },
});

module.exports = mongoose.model("Note", noteSchema);