// AutoShowBase - Designed by Jbryan Consulting
// Run: npm install && npm start -> http://localhost:3000
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const session = require('express-session');
const app = express();
const PORT = 3000;

// --- CHANGE YOUR ADMIN PASSWORD HERE ---
const ADMIN_USER = "admin";
const ADMIN_PASS = "Ra2da007@@@";

app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(express.static(__dirname));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(session({ secret:'autoshow-jbryan-secret', resave:false, saveUninitialized:true }));

const storage = multer.diskStorage({
  destination: (req,file,cb)=>{
    if(!fs.existsSync('uploads')) fs.mkdirSync('uploads');
    cb(null,'uploads/');
  },
  filename: (req,file,cb)=>{ cb(null, Date.now()+'-'+file.originalname.replace(/\s/g,'')); }
});
const upload = multer({ storage, limits:{ fileSize: 5*1024*1024 } });

let carsFile = 'cars.json';
if(!fs.existsSync(carsFile)) fs.writeFileSync(carsFile, JSON.stringify([
  {name:"Toyota Camry 2000", price:4500000, year:"2000", gear:"Automatic", fuel:"Petrol", desc:"Very neat, AC chilling, Tokunbo standard. Designed by Jbryan Consulting.", imgs:["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800","https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800","https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800","https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800","https://images.unsplash.com/photo-1542362567-b07e54358753?w=800"]},
  {name:"Toyota Corolla 2015", price:9800000, year:"2015", gear:"Automatic", fuel:"Petrol", desc:"First body, no fault.", imgs:["https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800","https://images.unsplash.com/photo-1550355291-bbee04a92027?w=800","https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800","https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800","https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800"]}
]));

app.get('/api/cars', (req,res)=>{ res.json(JSON.parse(fs.readFileSync(carsFile))); });
app.post('/api/login', (req,res)=>{
  if(req.body.username===ADMIN_USER && req.body.password===ADMIN_PASS){ req.session.isAdmin=true; return res.json({success:true}); }
  res.json({success:false, msg:"Wrong username or password"});
});
app.get('/api/check-admin', (req,res)=>{ res.json({isAdmin: !!req.session.isAdmin}); });
app.post('/api/logout', (req,res)=>{ req.session.destroy(()=>res.json({success:true})); });

app.post('/api/upload', upload.array('images',5), (req,res)=>{
  if(!req.session.isAdmin) return res.status(403).json({error:"Not admin"});
  let cars = JSON.parse(fs.readFileSync(carsFile));
  let newCar = { name:req.body.name, price:Number(req.body.price), year:req.body.year, gear:req.body.gear||"Automatic", fuel:req.body.fuel||"Petrol", desc:req.body.desc, imgs:req.files.map(f=>'/uploads/'+f.filename) };
  cars.unshift(newCar);
  fs.writeFileSync(carsFile, JSON.stringify(cars));
  res.json({success:true, car:newCar});
});

app.post('/api/delete', (req,res)=>{
  if(!req.session.isAdmin) return res.status(403).json({error:"Not admin"});
  let cars = JSON.parse(fs.readFileSync(carsFile));
  cars.splice(req.body.index,1);
  fs.writeFileSync(carsFile, JSON.stringify(cars));
  res.json({success:true});
});

app.listen(PORT, ()=> console.log(`✅ AutoShowBase running at http://localhost:${PORT} - Designed by Jbryan Consulting`));