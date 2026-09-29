
import http from "http";
const server=http.createServer((req,res)=>{
    res.writeHead(404,{"content-type":"text/html"});
    res.write("<h1>Hello world</h1>");
    // res.write("hello world");
    res.end();
})
server.listen(3000,()=>{
console.log("server is running on port 3000")
})