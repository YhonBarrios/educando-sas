const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('API Educando S.A.'));
app.listen(3001, () => console.log('Backend on 3001'));
