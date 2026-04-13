const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/terminals', require('./routes/terminals'));
app.use('/api/sessions', require('./routes/sessions'));
app.use('/api/billing', require('./routes/billing'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/users', require('./routes/users'));

require('./config/db');

app.get('/', (req, res) => res.send('TimeBill Pro API running'));

app.listen(5000, () => console.log('Server running on port 5000'));