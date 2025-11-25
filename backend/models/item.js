const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    title: { type: String, required: true },
    genre: { type: String, required: true },
    director: { type: String, required: true },
    releaseYear: { type: Number, required: true },
    description: { type: String},
    imageUrl: { type: String},
});

module.exports = mongoose.model('Item', itemSchema);

