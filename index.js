const express = require('express');
const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message:'Hello, World!'});
});

app.post('/data', (req, res) => {
    const data = req.body;
    console.log(data.message);
    res.json({ message: 'Data received' });
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});