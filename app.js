require("dotenv").config();

const express = require("express");
const methodOverride = require("method-override");
const connectDB = require("./config/db");
const bookingRoute = require("./routes/bookingRoute");

const app = express();

connectDB();

app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));

app.use("/", bookingRoute);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});