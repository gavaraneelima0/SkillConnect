require('dotenv').config();
const { MongoClient } = require('mongodb');
const fs = require('fs');


// Replace with your actual MongoDB Atlas URI
const uri = process.env.MONGODB_URI;
const dbName = 'test'; // your DB name
const collectionName = 'questions'; // your collection name

async function insertQuestions() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection(collectionName);

    const questions = JSON.parse(fs.readFileSync('questions.json', 'utf8'));

    const result = await collection.insertMany(questions);
    console.log(`✅ Inserted ${result.insertedCount} questions into '${collectionName}' collection.`);
  } catch (err) {
    console.error('❌ Error inserting questions:', err);
  } finally {
    await client.close();
  }
}

insertQuestions();
