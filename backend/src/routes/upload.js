
const express = require('express');
const multer = require('multer');
const Tesseract = require('tesseract.js');
const pdfParse = require('pdf-parse');
const fs = require('fs');

const router = express.Router();

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'image/png', 'image/jpeg'];
    cb(null, allowed.includes(file.mimetype));
  }
});

router.post('/offer', upload.single('document'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'PDF or image required' });
  }

  try {
    let extractedText = '';

    if (req.file.mimetype === 'application/pdf') {
      const data = await pdfParse(req.file.path);
      extractedText = data.text || '';
    }

    if (!extractedText.trim()) {
      const result = await Tesseract.recognize(
        req.file.path,
        'eng'
      );
      extractedText = result.data.text;
    }

    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      message: 'Document processed successfully',
      extractedText
    });

  } catch (error) {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
