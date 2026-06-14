import path from 'path';
import express from 'express';
import multer from 'multer';

const router = express.Router();

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename(req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    }
});



const upload = multer({
    storage
});

router.post('/', upload.array('images', 5), (req, res) => {
    const imagePaths = req.files.map(file => `/${file.path.replace(/\\/g, '/')}`);
    res.send(imagePaths);
});

export default router;
