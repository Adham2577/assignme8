
import express from "express";
const router = express.Router();

// 1
router.post("/collection/books", async (req, res) => {
  await req.db.createCollection("books", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["title"],
        properties: {
          title: { bsonType: "string", minLength: 1 }
        }
      }
    }
  });
  res.send("books created");
});

// 2
router.post("/collection/authors", async (req, res) => {
  await req.db.collection("authors").insertOne({ name: "Author" });
  res.send("authors created");
});

// 3
router.post("/collection/logs/capped", async (req, res) => {
  await req.db.createCollection("logs", {
    capped: true,
    size: 1048576
  });
  res.send("logs created");
});

// 4
router.post("/collection/books/index", async (req, res) => {
  await req.db.collection("books").createIndex({ title: 1 });
  res.send("index created");
});

// 5
router.post("/books", async (req, res) => {
  await req.db.collection("books").insertOne(req.body);
  res.send("inserted one");
});

// 6
router.post("/books/batch", async (req, res) => {
  await req.db.collection("books").insertMany(req.body);
  res.send("inserted many");
});

// 7
router.post("/logs", async (req, res) => {
  await req.db.collection("logs").insertOne(req.body);
  res.send("log added");
});

// 8
router.patch("/books/:title", async (req, res) => {
  await req.db.collection("books").updateOne(
    { title: req.params.title },
    { $set: { year: 2022 } }
  );
  res.send("updated");
});

// 9
router.get("/books/title", async (req, res) => {
  const data = await req.db.collection("books").findOne({
    title: req.query.title
  });
  res.json(data);
});

// 10
router.get("/books/year", async (req, res) => {
  const data = await req.db.collection("books").find({
    year: {
      $gte: Number(req.query.from),
      $lte: Number(req.query.to)
    }
  }).toArray();
  res.json(data);
});

// 11
router.get("/books/genre", async (req, res) => {
  const data = await req.db.collection("books")
    .find({ genres: req.query.genre }).toArray();
  res.json(data);
});

// 12
router.get("/books/skip-limit", async (req, res) => {
  const data = await req.db.collection("books")
    .find()
    .sort({ year: -1 })
    .skip(2)
    .limit(3)
    .toArray();
  res.json(data);
});

// 13
router.get("/books/year-integer", async (req, res) => {
  const data = await req.db.collection("books")
    .find({ year: { $type: "int" } }).toArray();
  res.json(data);
});

// 14
router.get("/books/exclude-genres", async (req, res) => {
  const data = await req.db.collection("books")
    .find({ genres: { $nin: ["Horror", "Science Fiction"] } }).toArray();
  res.json(data);
});

// 15
router.delete("/books/before-year", async (req, res) => {
  await req.db.collection("books").deleteMany({
    year: { $lt: Number(req.query.year) }
  });
  res.send("deleted");
});

// 16
router.get("/books/aggregate1", async (req, res) => {
  const data = await req.db.collection("books").aggregate([
    { $match: { year: { $gt: 2000 } } },
    { $sort: { year: -1 } }
  ]).toArray();
  res.json(data);
});

// 17
router.get("/books/aggregate2", async (req, res) => {
  const data = await req.db.collection("books").aggregate([
    { $match: { year: { $gt: 2000 } } },
    { $project: { _id: 0, title: 1, author: 1, year: 1 } }
  ]).toArray();
  res.json(data);
});

// 18
router.get("/books/aggregate3", async (req, res) => {
  const data = await req.db.collection("books").aggregate([
    { $unwind: "$genres" }
  ]).toArray();
  res.json(data);
});

// 19
router.get("/books/aggregate4", async (req, res) => {
  const data = await req.db.collection("books").aggregate([
    {
      $lookup: {
        from: "logs",
        localField: "title",
        foreignField: "message",
        as: "logsData"
      }
    }
  ]).toArray();
  res.json(data);
});

export default router;
