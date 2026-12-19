import mongoose from "mongoose";

const dropLegacyUniqueSlugIndexes = async () => {
  const collections = ["news", "breakingnews"];

  for (const collectionName of collections) {
    try {
      const collection = mongoose.connection.db.collection(collectionName);
      const indexes = await collection.indexes();

      for (const index of indexes) {
        if (index.name === "slug_1" && index.unique) {
          await collection.dropIndex(index.name);
          console.log(
            `Dropped legacy unique index ${index.name} on ${collectionName}`,
          );
        }
      }
    } catch (error) {
      if (error?.codeName !== "NamespaceNotFound") {
        console.error(
          `Could not clean unique slug index on ${collectionName}:`,
          error.message,
        );
      }
    }
  }
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URL);

    await dropLegacyUniqueSlugIndexes();

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;