import "dotenv/config";
import app from "./app.ts";
import connectDB from "./config/db.ts";

const PORT = process.env.PORT || 9000;

connectDB();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
