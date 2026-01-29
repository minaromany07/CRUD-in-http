// Assignment 3
// Q1
// const fs = require('node:fs')
// const path = require('node:path')
// const {createGzip} = require('node:zlib')
// const filePath = path.resolve('./data.txt')
// const writePath = path.resolve("./written.txt")
// const zipFile = path.resolve('./data.txt.gz')
// const readStream = fs.createReadStream(filePath,{encoding:'utf-8'})
// readStream.on('data',(chunk)=>{
//     console.log({chunk});
// })
// =============================================================================================
// Q2
// const writeStream = fs.createWriteStream(writePath,{encoding:'utf-8'})
// readStream.on('data',(chunk)=>{
//     console.log({chunk});
//     writeStream.write(chunk)
//     console.log('Done');

// })
// ================================================================================================
// Q3
// const zip = createGzip()
// const writeZipFile = fs.createWriteStream(zipFile)
// readStream.pipe(zip).pipe(writeZipFile)
// ===================================================================================================
// CRUD operations
const http = require("node:http");
const path = require("node:path");
const fs = require("node:fs");
const { findPackageJSON } = require("node:module");
const localDB = path.resolve("./users.json");
const port = 3000;
http
  .createServer((req, res) => {
    console.log(req);
    const { method, url } = req;
    console.log(method, url);
    const readStream = fs.createReadStream(localDB, { encoding: "utf-8" });
    readStream.on("data", (chunk) => {
      localData = JSON.parse(chunk);
    });
    // Get all users
    if (method === "GET" && url === "/") {
      readStream.on("data", (chunk) => {
        res.writeHead(200, { "content-type": "application/json" });
        res.write(chunk);
        res.end();
      });
    }
    // Create user
    else if (method === "POST" && url === "/signup") {
      let data = "";
      req.on("data", (chunk) => {
        data += chunk;
         data = JSON.parse(data)
      });
      req.on("end", () => {
     let dataBase = fs.readFileSync(localDB,{encoding:'utf-8'})
      dataBase = JSON.parse(dataBase)
      const {email} = data
      const userExisted = dataBase.find(user =>{
        return user.email == email
      })
      if(!userExisted){
          dataBase.push(data)
      console.log(dataBase);
      fs.writeFileSync(localDB,JSON.stringify(dataBase))
      res.writeHead(201,{"content-type":"application/json"})
        res.write(JSON.stringify({"message":"user created successfully"}))
        res.end()
      }else{
        res.writeHead(409,{"content-type":"application/json"})
        res.write(JSON.stringify({"message":"user is already exist"}))
        res.end()
      }
        });
        }
        // Update user
        else if(method === "PATCH" && url.startsWith("/user")){
          const id = url.split("/")[2]
          let data =''
          req.on('data',(chunk)=>{
            data += chunk
          })
          req.on("end",()=>{
              let users = fs.readFileSync(localDB,{encoding:'utf-8'})
          users = JSON.parse(users)
          const indexUser = users.findIndex((ind)=>{
            return ind.id == id
          })
          if(indexUser == -1){
            res.writeHead(404,{"content-type":"application/json"})
            res.end(JSON.stringify({message:"User not found"}))
          }else{
            Object.assign(users[indexUser],JSON.parse(data))
            fs.writeFileSync(localDB,JSON.stringify(users))
            res.writeHead(200,{"content-type":"application/json"})
            res.end(JSON.stringify({message:"user updated successfully"}))
          }
          })
        }
        // delete user
        else if(method === "DELETE" && url.startsWith("/user")){
          const id = url.split('/')[2]
          let users = fs.readFileSync(localDB,{encoding:'utf-8'})
          users = JSON.parse(users)
          const indexUser = users.findIndex((ind)=>{
            return ind.id == id
          })
          if(indexUser == -1){
            res.writeHead(404,{"content-type":"application/json"})
            res.end(JSON.stringify({message:"User Not Found"}))
          }else{
            users.splice(indexUser,1)
            fs.writeFileSync(localDB,JSON.stringify(users))
            res.writeHead(200,{"content-type":"application/json"})
            res.end(JSON.stringify({message:"user deleted successfully"}))
          }
        }
  })
  .listen(port, "127.0.0.1", 511, () => {});
  // Node internals
  // =================================================================================================
  // Q1 What is the Node.js Event Loop?
  // the node.js event loop is a mechanism that allows node.js to execute asynchronous operations using the single thread
  // ==================================
  // Q2 What is Libuv and What Role Does It Play in Node.js?
  // the libuv is considered the engine of node.js it's a low level library built by C++
  // it has many roles in node.js as it's handle asynchronous operations and implements the event loop
  // ==================================
  // Q3 How Does Node.js Handle Asynchronous Operations Under the Hood?
  // it first runs the syncronous operations and send the asyncronous to the libuv which works with multi threads and 
  // runs the operations in that order 1-call backs , 2-microtasks, 3-timers and network
  // ===================================
  // Q4 What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js?
  // call stack is the place where javascript runs the code in only runs sync operations
  // the event queue is the place where the async operations waits in it untill the call stack is free
  // the event loop is used to adjust the operations between the call stack and the event queue 
  // ===================================
  // Q5 What is the Node.js Thread Pool and How to Set the Thread Pool Size?
  // the thread pool is a group of threads used by Libuv to manage the async operations so they don't block the main JS thread
  // ===================================
  // Q6 How Does Node.js Handle Blocking and Non-Blocking Code Execution?
  // Node.js can't handle the blocking code like loops and complex calculations
  // However, it can runs non-blocking code efficiently using the event loop 
