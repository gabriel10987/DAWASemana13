const Item = require('../models/item');

// Obtener todos los elementos
exports.getItems = (req, res) => {
    Item.find()
        .then((items) => {
            res.json(items);
        })
        .catch((error) => {
            res.status(500).json({ error: error.message });
        });
}

// Obtener un elemento por su ID
exports.getItemById = (req, res) => {
    Item.findById(req.params.id)
        .then((item) =>{
            if (!item) {
                return res.status(400).json({ message: 'Elemento no encontrado' });
            }
            res.json(item);
        })
        .catch((error) => {
            res.status(500).json({ error: error.message });
        }); 
}

// Crear un nuevo elemento (película)
exports.createItem = (req, res) => {
    const newItem = new Item({
        title: req.body.title, 
        genre: req.body.genre,    
        director: req.body.director,     
        releaseYear: req.body.releaseYear, 
        description: req.body.description,  
        imageUrl: req.body.imageUrl          
    });

    newItem.save()
        .then((item) => {
            res.status(201).json(item);
        })
        .catch((error) => {
            res.status(500).json({ error: error.message });
        });
};

// Actualizar un elementos existente
exports.updateItem = (req, res) => {
    Item.findByIdAndUpdate(req.params.id, req.body, {new: true})
        .then((item) => {
            if (!item) {
                return res.status(404).json({ message: 'Elemento no encontrado' });
            }
            res.json(item);
        })
        .catch((error) => {
            res.status(500).json({ error: error.message });
        })
}

// Eliminar un elemento existente
exports.deleteItem = (req, res) => {
    Item.findByIdAndDelete(req.params.id)
        .then((item) => {
            if (!item) {
                return res.status(404).json({ message: 'Elemento no encontrado' });
            }
            res.json({ message: 'Elemento eliminado correctamente' });
        })
        .catch((error) => {
            res.status(500).json({ error: error.message });
        })
}