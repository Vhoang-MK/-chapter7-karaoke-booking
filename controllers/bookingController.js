const Booking = require("../models/bookingModel");
const Room = require("../models/roomModel");

// Helper: format Date → "YYYY-MM-DDTHH:mm" cho input datetime-local
const formatDT = (date) => {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find();
    res.render("booking", { bookings });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

const deleteBooking = async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.redirect("/");
  } catch (error) {
    res.status(500).send(error.message);
  }
};

const showCreateForm = async (req, res) => {
  try {
    const rooms = await Room.find({});
    res.render("bookRoom", { error: null, rooms });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

const createBooking = async (req, res) => {
  try {
    const { customerName, roomNumber, startTime, endTime } = req.body;

    // Kiểm tra phòng tồn tại
    const room = await Room.findOne({ roomNumber });
    if (!room) {
      const rooms = await Room.find({});
      return res.render("bookRoom", { error: "Room number does not exist in the system", rooms });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    // Kiểm tra giờ hợp lệ
    if (end <= start) {
      const rooms = await Room.find({});
      return res.render("bookRoom", { error: "End time must be greater than start time", rooms });
    }

    // Kiểm tra trùng lịch phòng
    const overlap = await Booking.findOne({
      roomNumber,
      startTime: { $lt: end },
      endTime: { $gt: start }
    });

    if (overlap) {
      const rooms = await Room.find({});
      return res.render("bookRoom", {
        error: `Room ${roomNumber} is already booked from ${overlap.startTime.toLocaleString()} to ${overlap.endTime.toLocaleString()}`,
        rooms
      });
    }

    const hours = (end - start) / (1000 * 60 * 60);
    const totalAmount = hours * room.pricePerHour;

    const booking = new Booking({ customerName, roomNumber, startTime: start, endTime: end, totalAmount });
    await booking.save();

    res.redirect("/");
  } catch (err) {
    res.status(500).send(err.message);
  }
};

const showUpdateForm = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).send("Booking not found");

    const rooms = await Room.find({});
    res.render("updateRoom", {
      booking,
      error: null,
      rooms,
      startTimeFormatted: formatDT(booking.startTime),
      endTimeFormatted: formatDT(booking.endTime)
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
};

const updateBooking = async (req, res) => {
  try {
    const { customerName, roomNumber, startTime, endTime } = req.body;

    // Kiểm tra phòng tồn tại
    const room = await Room.findOne({ roomNumber });
    if (!room) {
      const booking = await Booking.findById(req.params.id);
      const rooms = await Room.find({});
      return res.render("updateRoom", {
        booking, rooms, error: "Room number does not exist in the system",
        startTimeFormatted: formatDT(booking.startTime),
        endTimeFormatted: formatDT(booking.endTime)
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    // Kiểm tra giờ hợp lệ
    if (end <= start) {
      const booking = await Booking.findById(req.params.id);
      const rooms = await Room.find({});
      return res.render("updateRoom", {
        booking, rooms, error: "End time must be greater than start time",
        startTimeFormatted: formatDT(booking.startTime),
        endTimeFormatted: formatDT(booking.endTime)
      });
    }

    // Kiểm tra trùng lịch (bỏ qua booking hiện tại)
    const overlap = await Booking.findOne({
      roomNumber,
      _id: { $ne: req.params.id },
      startTime: { $lt: end },
      endTime: { $gt: start }
    });

    if (overlap) {
      const booking = await Booking.findById(req.params.id);
      const rooms = await Room.find({});
      return res.render("updateRoom", {
        booking, rooms,
        error: `Room ${roomNumber} is already booked from ${overlap.startTime.toLocaleString()} to ${overlap.endTime.toLocaleString()}`,
        startTimeFormatted: formatDT(booking.startTime),
        endTimeFormatted: formatDT(booking.endTime)
      });
    }

    const hours = (end - start) / (1000 * 60 * 60);
    const totalAmount = hours * room.pricePerHour;

    await Booking.findByIdAndUpdate(req.params.id, {
      customerName, roomNumber, startTime: start, endTime: end, totalAmount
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

