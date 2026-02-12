if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const listingRoutes = require("./routes/listingRoutes.js");
const userRoutes = require("./routes/userRoutes.js");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const app = express();

const PORT = process.env.PORT || 8080;
const sessionSecret = process.env.SESSION_SECRET || "fallbacksecret";
const dburl = process.env.MONGO_URL;

app.set("trust proxy", 1);

const isProd = process.env.NODE_ENV === "production";

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());

mongoose
  .connect(dburl)
  .then(() => console.log("Connected to MongoDB"))
  .catch((error) => console.error("DB Connection error", error));

const store = MongoStore.create({
  mongoUrl: dburl,
  collectionName: "sessions",
  ttl: 14 * 24 * 60 * 60,
  autoRemove: "native",
});

store.on("error", (err) => {
  console.error("ERROR in MONGO SESSION STORE", err);
});

app.use(
  session({
    store,
    name: "guestnest.sid",
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    proxy: true,
    cookie: {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.get("/session-test", (req, res) => {
  req.session.visits = (req.session.visits || 0) + 1;
  res.json({ ok: true, visits: req.session.visits });
});

app.use("/listings", listingRoutes);
app.use("/", userRoutes);

app.use((err, req, res, next) => {
  console.error("Server Error:", err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: "Something went wrong!" });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});