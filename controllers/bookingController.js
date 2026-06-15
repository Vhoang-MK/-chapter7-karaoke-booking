const Booking = require("../models/bookingModel");
const Room = require("../models/roomModel");

const getBookings = async (req, res) => {
    try {
        const bookings = await Booking.find();
        res.render("booking", {bookings});
    } catch (error) {
        res.status(500).send(err.message);
    }
}
const deleteBooking = async (req, res) => {
    try {
        await Booking.findByIdAndDelete(req.params.id);
        res.redirect("/");
    } catch (error) {
        res.status(500).send(err.message);
    }
}

const showCreateForm = async (req, res) => {
    try {
        res.render("bookRoom", {error: null});
    } catch (error) {
        res.status(500).send(err.message);
    }
}

const createBooking = async (req, res) => {
    try {
        const {customerName, roomNumber, startTime, endTime} = req.body;

        const room = await Room.findOne({ roomNumber: roomNumber });

    if (!room) {
      return res.render("bookRoom", {
        error: "Room number does not exist in the system"
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (end <= start) {
      return res.render("bookRoom", {
        error: "End time must be greater than start time"
      });
    }

    const hours = (end - start) / (1000 * 60 * 60);
    const totalAmount = hours * room.pricePerHour;

    const booking = new Booking({
      customerName,
      roomNumber,
      startTime: start,
      endTime: end,
      totalAmount
    });

    await booking.save();

    res.redirect("/");
  } catch (err) {
    res.status(500).send(err.message);
  }
}

const showUpdateForm = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).send("Booking not found");
    }

    res.render("updateRoom", { booking, error: null });
  } catch (err) {
    res.status(500).send(err.message);
  }
};
const updateBooking = async (req, res) => {
  try {
    const { customerName, roomNumber, startTime, endTime } = req.body;

    const room = await Room.findOne({ roomNumber: roomNumber });

    if (!room) {
      const booking = await Booking.findById(req.params.id);
      return res.render("updateRoom", {
        booking,
        error: "Room number does not exist in the system"
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (end <= start) {
      const booking = await Booking.findById(req.params.id);
      return res.render("updateRoom", {
        booking,
        error: "End time must be greater than start time"
      });
    }

    const hours = (end - start) / (1000 * 60 * 60);
    const totalAmount = hours * room.pricePerHour;

    await Booking.findByIdAndUpdate(req.params.id, {
      customerName,
      roomNumber,
      startTime: start,
      endTime: end,
      totalAmount
    });

    res.redirect("/");
  } catch (err) {
    res.status(500).send(err.message);
  }
};

module.exports = {
  getBookings,
  showCreateForm,
  createBooking,
  showUpdateForm,
  updateBooking,
  deleteBooking
};
