const http = require("http");
const fs = require("fs");

const file = "./data.json";

function readUsers() {
    if (!fs.existsSync(file)) return {}; 
    let data = fs.readFileSync(file, "utf8");
    return data ? JSON.parse(data) : {};
}

function saveUsers(users) {
    fs.writeFileSync(file, JSON.stringify(users, null, 2));
}

function send(res, data) {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
    const path = req.url;
    const method = req.method;
    const users = readUsers(); 

    // ====== POST ====== 
    if (method === "POST" && path === "/http") {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", () => {
            const data = JSON.parse(body);
            const id = "u" + Date.now(); 

            for (let key in users) {
                if (users[key].email === data.email) {
                    return send(res, { message: "Email already used" });
                }
            }

            users[id] = { id, ...data };
            saveUsers(users);
            send(res, { message: "User added", user: users[id] });
        });
        return;
    }

    // ====== GET  ====== 
    if (method === "GET" && path === "/http") {
        return send(res, Object.values(users));
    }

    // ====== GET / id ======
    if (method === "GET" && path.startsWith("/http/")) {
        const id = path.split("/")[2];
        if (!users[id]) return send(res, { message: "User not found" });
        return send(res, users[id]);
    }

    // ====== PATCH ====== 
    if (method === "PATCH" && path.startsWith("/http/")) {
        const id = path.split("/")[2];
        if (!users[id]) return send(res, { message: "User not found" });

        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", () => {
            const data = JSON.parse(body);

            if (data.email) {
                for (let key in users) {
                    if (users[key].email === data.email && key !== id) {
                        return send(res, { message: "Email already used" });
                    }
                }
            }

            users[id] = { ...users[id], ...data };
            saveUsers(users);
            send(res, { message: "User updated", user: users[id] });
        });
        return;
    }

    // ====== DELETE  ====== 
    if (method === "DELETE" && path.startsWith("/http/")) {
        const id = path.split("/")[2];
        if (!users[id]) return send(res, { message: "User not found" });

        delete users[id];
        saveUsers(users);
        return send(res, { message: "User deleted" });
    }

    send(res, { message: "Route not found" });
});

server.listen(3000, () => {
    console.log("Server running...");
});
