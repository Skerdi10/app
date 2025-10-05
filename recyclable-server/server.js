const express = require('express');
const bodyParser = require('body-parser');
const tf = require('@tensorflow/tfjs-node');
const mobilenet = require('@tensorflow-models/mobilenet');
const sharp = require('sharp');
const fs = require('fs');
const multer = require('multer');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(bodyParser.json());

let model;
(async () => {
  model = await mobilenet.load();
  console.log('AI model loaded!');
})();

// Example map for AI categories
const recycleInfo = {
  "water bottle": {
    recyclable: true,
    reuse: ["3D printing filament", "plant pots", "insulation filler"]
  },
  "banana": {
    recyclable: false,
    reuse: ["compost", "animal feed"]
  },
  "plastic bag": {
    recyclable: true,
    reuse: ["trash liners", "insulation filler"]
  }
};

app.post('/api/analyze', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

  try {
    const imageBuffer = await sharp(req.file.path)
      .resize({ width: 224, height: 224 })
      .toBuffer();
      
    const tfimage = tf.node.decodeImage(imageBuffer, 3);
    const predictions = await model.classify(tfimage);
    tfimage.dispose();

    fs.unlinkSync(req.file.path); // delete temp file

    // Pick top prediction
    const top = predictions[0].className.toLowerCase();
    const info = Object.keys(recycleInfo).find(key => top.includes(key)) || null;

    if (info) {
      res.json({
        label: top,
        recyclable: recycleInfo[info].recyclable,
        reuse: recycleInfo[info].reuse
      });
    } else {
      res.json({
        label: top,
        recyclable: false,
        reuse: ["No suggestions available"]
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to analyze image' });
  }
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
