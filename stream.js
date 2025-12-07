//1. Use a readable stream to read a file in chunks and log each chunk.  
//2. Use readable and writable streams to copy content from one file to another.
//3. Create a pipeline that reads a file, compresses it, and writes it to another file. 


const fs = require("node:fs");
const path = require("node:path");
const { createGzip } = require("node:zlib");

const fileePath = path.resolve("./data.txt");
const destPath = path.resolve("./dest.txt");
const gzipPath = path.resolve("./data.txt.gz");
const zip = createGzip(); 


const readStream = fs.createReadStream(fileePath, {
    highWaterMark: 10,
    encoding: "utf-8"
});

const writeStream = fs.createWriteStream(destPath);
const writeGzipStream = fs.createWriteStream(gzipPath);
readStream.pipe(zip).pipe(writeGzipStream);

readStream.on("data", (chunk) => {
    console.log("==============");
    console.log({ chunk });
    console.log("==============");
    writeStream.write(chunk);
});

readStream.on("end", () => {
    console.log("Finished reading file");
});

readStream.on("error", (err) => {
    console.log(err);
});