const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const register = async (req, res) => {
  try {
    console.log("REQ BODY:", req.body);

    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Užpildyk visus laukus" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Slaptažodis turi būti bent 6 simbolių" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Toks el. paštas jau naudojamas" });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    return res.status(201).json({
      message: "Vartotojas užregistruotas sėkmingai",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);

    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "Toks el. paštas jau naudojamas" });
    }

    return res.status(500).json({
      message: error.message || "Registracijos klaida",
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: "Įvesk el. paštą ir slaptažodį" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res
        .status(401)
        .json({ message: "Neteisingi prisijungimo duomenys" });
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      return res
        .status(401)
        .json({ message: "Neteisingi prisijungimo duomenys" });
    }

    return res.status(200).json({
      message: "Prisijungimas sėkmingas",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res
      .status(500)
      .json({ message: error.message || "Prisijungimo klaida" });
  }
};

module.exports = { register, login };
