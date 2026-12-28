const fs = require('fs/promises');
const path = require('path');
const Book = require('../models/Book');

const removeLocalImage = async (imageUrl, req) => {
  const localImagePrefix = `${req.protocol}://${req.get('host')}/images/`;
  if (!imageUrl.startsWith(localImagePrefix)) {
    return;
  }

  const filename = path.basename(imageUrl.slice(localImagePrefix.length));
  if (!filename) {
    return;
  }

  const imagePath = path.join(__dirname, '..', 'images', filename);
  try {
    await fs.unlink(imagePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
};

/*
exports.createBook = (req, res, next) => {
  const book = new Book({
    ...req.body
  });
  book.save()
    .then(() => res.status(201).json({message: 'objet enregistré !'}))
    .catch(error => res.status(400).json({ error }));
};
*/

exports.createBook = (req, res, next) => {
  const bookObject = JSON.parse(req.body.book);
  delete bookObject._id;
  delete bookObject._userId;
  const book = new Book({
    ...bookObject,
    userId: req.auth.userId,
    imageUrl: `${req.protocol}://${req.get('host')}/images/${req.file.filename}`
  });

  book.save()
    .then(() => res.status(201).json({message: 'objet enregistré !'}))
    .catch(error => res.status(400).json({ error }));
}

exports.modifyBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Livre introuvable' });
    }

    if (book.userId !== req.auth.userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const previousImageUrl = book.imageUrl;
    const bookObject = req.file ? {
      ...JSON.parse(req.body.book),
      imageUrl: `${req.protocol}://${req.get('host')}/images/${req.file.filename}`
    } : { ...req.body };

    delete bookObject._userId;
    await Book.updateOne({ _id: book._id }, { ...bookObject, _id: book._id });

    if (req.file && previousImageUrl !== bookObject.imageUrl) {
      await removeLocalImage(previousImageUrl, req);
    }

    return res.status(200).json({ message: 'Objet modifié !' });
  } catch (error) {
    return next(error);
  }
};

exports.deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Livre introuvable' });
    }

    if (book.userId !== req.auth.userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Book.deleteOne({ _id: book._id });

    await removeLocalImage(book.imageUrl, req);

    return res.status(200).json({ message: 'Objet supprimé !' });
  } catch (error) {
    return next(error);
  }
};

exports.getOneBook = (req, res, next) => {
  Book.findOne({ _id: req.params.id })
    .then(book => res.status(200).json(book))
    .catch(error => res.status(404).json({ error }));
};

exports.getAllBooks = (req, res, next) => {
  Book.find()
    .then(books => res.status(200).json(books))
    .catch(error => res.status(400).json({ error }));
};