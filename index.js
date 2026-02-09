import express from 'express'
import path from 'path'
import { MongoClient, ObjectId } from 'mongodb';
import { title } from 'process';

const app = express();
const publicPath = path.resolve('public')
app.use (express.static(publicPath));

const dbName="node-Project";
const collectionName="todo"
const url= "mongodb://localhost:27017"
const client= new MongoClient(url)

const connection=async()=>{
    const connect= await client.connect();
    return await connect.db(dbName)
}

app.use(express.urlencoded({extended:false}));


app.set("view engine",'ejs')

app.get("/",async(req,resp)=>{
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.find().toArray();
    console.log(result);
    resp.render("list",{result})
})

app.get("/add",(req,resp)=>{
    resp.render("add")
})

app.get("/update",(req,resp)=>{
    resp.render("update")
})
app.post("/update",(req,resp)=>{
    resp.redirect("/")
})
app.post("/add",async(req,resp)=>{
    const db= await connection();
    const collection =db.collection(collectionName);
    const result = await collection.insertOne(req.body)
    if(result){
       resp.redirect("/")
    }else{
        resp.redirect("/add")
    }
   
})
app.get("/delete/:id",async(req,resp)=>{
    const db= await connection();
    const collection =db.collection(collectionName);
    const result =await collection.deleteOne({_id:new ObjectId(req.params.id)})
    if(result.deletedCount > 0){
       resp.redirect("/")
    }else{
        resp.redirect("Some Error")
    }
   
})
app.get("/update/:id",async(req,resp)=>{
    const db= await connection();
    const collection =db.collection(collectionName);
    const result =await collection.findOne({_id:new ObjectId(req.params.id)})
    console.log(result);
    if(result){
       resp.render("update",{result})
    }else{
        resp.redirect("Some Error")
    }
   
})
app.post("/update/:id",async(req,resp)=>{
    const db= await connection();
    const collection =db.collection(collectionName);
    const filter= {_id:new ObjectId(req.params.id)}
    const updateData={$set:{title:req.body.title, description:req.body.description}}
    const result =await collection.updateOne(filter,updateData)
    console.log(result);
    if(result.modifiedCount > 0){
       resp.redirect("/")
    }else{
        resp.redirect("Some Error")
    }
   
})

app.listen(3200)