require('dotenv').config();
const SequelizeAuto = require('sequelize-auto');

const auto = new SequelizeAuto(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5433,
    dialect: 'postgres',
    directory: './models', 
    caseModel: 'p',       
    caseFile: 'c',   
    singularize: true,
    additional: {
      timestamps: false,
    },
    tables: ['Room', 'RoomMembers', 'Messages','User'],
  }
);

auto.run()
  .then(data => {
    console.log('Selected models generated successfully!');
  })
  .catch((err) => console.error('Error generating models:', err));
