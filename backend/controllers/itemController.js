import Item from '../models/Item.js';
import { logError } from '../server.js';

// @desc    Fetch all items
// @route   GET /api/items
// @access  Public
const getItems = async (req, res) => {
    try {
        const seller = req.query.seller ? { seller: req.query.seller } : {};
        const keyword = req.query.keyword ? {
            title: {
                $regex: req.query.keyword,
                $options: 'i'
            }
        } : {};

        const category = req.query.category ? { category: req.query.category } : {};

        let sort = {};
        if (req.query.sort === 'price_low_high') sort = { price: 1 };
        else if (req.query.sort === 'price_high_low') sort = { price: -1 };
        else sort = { createdAt: -1 }; // newest first defaults

        const items = await Item.find({ ...keyword, ...category, ...seller })
            .populate('seller', 'name department profilePicture year')
            .sort(sort);

        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Fetch single item
// @route   GET /api/items/:id
// @access  Public
const getItemById = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate('seller', 'name email department year profilePicture');

        if (item) {
            item.views += 1;
            await item.save();
            res.json(item);
        } else {
            res.status(404).json({ message: 'Item not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Create an item
// @route   POST /api/items
// @access  Private
const createItem = async (req, res) => {
    const {
        title,
        description,
        category,
        condition,
        price,
        images,
        contactPreference,
        location
    } = req.body;

    console.log('Creating item with body:', req.body);
    console.log('User ID:', req.user._id);

    try {
        const item = new Item({
            title,
            description,
            category,
            condition,
            price,
            images: images || [],
            contactPreference,
            location,
            seller: req.user._id
        });

        const createdItem = await item.save();
        console.log('Item created successfully:', createdItem._id);
        res.status(201).json(createdItem);
    } catch (error) {
        logError(`Error in createItem: ${error.message} - ${JSON.stringify(error.errors || {})}`);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};


// @desc    Update an item
// @route   PUT /api/items/:id
// @access  Private
const updateItem = async (req, res) => {
    const { title, description, category, condition, price, images, contactPreference, location, isSold } = req.body;

    try {
        const item = await Item.findById(req.params.id);

        if (item) {
            // Check if user is the seller or an admin
            if (item.seller.toString() !== req.user._id.toString() && !req.user.isAdmin) {
                return res.status(401).json({ message: 'User not authorized to update this item' });
            }

            item.title = title || item.title;
            item.description = description || item.description;
            item.category = category || item.category;
            item.condition = condition || item.condition;
            item.price = price !== undefined ? price : item.price;
            item.images = images || item.images;
            item.contactPreference = contactPreference || item.contactPreference;
            item.location = location || item.location;
            item.isSold = isSold !== undefined ? isSold : item.isSold;

            const updatedItem = await item.save();
            res.json(updatedItem);
        } else {
            res.status(404).json({ message: 'Item not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Delete an item
// @route   DELETE /api/items/:id
// @access  Private
const deleteItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (item) {
            if (item.seller.toString() !== req.user._id.toString() && !req.user.isAdmin) {
                return res.status(401).json({ message: 'User not authorized to delete this item' });
            }

            await item.deleteOne();
            res.json({ message: 'Item removed' });
        } else {
            res.status(404).json({ message: 'Item not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

export { getItems, getItemById, createItem, updateItem, deleteItem };
