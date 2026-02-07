const express = require("express");
const bcrypt = require("bcrypt"); // creating hashcode using bcrypt
const { UserModel, TodoModel } = require("./db");
const { auth, JWT_SECRET } = require("./auth");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
require("dotenv").config(); // for keeping secret JWT in .env file

mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB error:", err));

const app = express();
app.use(express.json());

// this part of code convert password into hashpassword and then return it to usermodel
app.post("/signup", async function(req, res) {
    const email = req.body.email;
    const password = req.body.password;
    const name = req.body.name;
    try{
    const hashPassword = await bcrypt.hash(password, 10);

    await UserModel.create({
        email: email,
        password: hashPassword,
        name: name
    });
    
    res.json({
        message: "You are signed up"
    })
}
     catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "User already exists"
      });
    }
}
  res.status(500).json({
      message: "Something went wrong"
    });
});

// this part is for sign in it check whether user is already registered or need to register
app.post("/signin", async function(req, res) {
    const email = req.body.email;
    const password = req.body.password;
    const user = await UserModel.findOne({email});
    if(!user){
        return res.status(403).json({
            message: "Incorrect creds"
        });
    }

    const passwordMatch = await bcrypt.compare(password,user.password);
    if(!passwordMatch){
        return res.status(403).json({
            message:"Incorrect creds"
        });
    }
    const token = jwt.sign(
        { id:user._id.toString() },
            JWT_SECRET 
    );
    res.json({token});
});


app.post("/todo", auth, async function(req, res) {
    const userId = req.userId;
    const title = req.body.title;
    const done = req.body.done;

    await TodoModel.create({
        userId,
        title,
        done
    });

    res.json({
        message: "Todo created"
    })
});


app.get("/todos", auth, async function(req, res) {
    const userId = req.userId;

    const todos = await TodoModel.find({
        userId
    });

    res.json({
        todos
    })
});

app.listen(3000,()=>{
    console.log("Server running on port 3000");
});
