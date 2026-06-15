const express = require("express");
const router = express.Router();

const {
  getBookings,
  showCreateForm,
  createBooking,
  showUpdateForm,
  updateBooking,
  deleteBooking
} = require("../controllers/bookingController");

router.get("/", getBookings);
router.get("/book-room", showCreateForm);
router.post("/book-room", createBooking);

router.get("/update-room/:id", showUpdateForm);
router.put("/update-room/:id", updateBooking);

router.delete("/booking/:id", deleteBooking);

module.exports = router;