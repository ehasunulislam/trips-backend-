import app from "./app";
import configur from "./config/configur";
import { transporter } from "./lib/nodemailer";
import { prisma } from "./lib/prisma";
import { redisClient } from "./lib/redis";

const PORT = configur.port || 5000;


const serverFunction = async() => {
    try {
        await prisma.$connect();
		console.log("Connected to the database successfully.");

        await redisClient.connect();
		console.log("Redis connected successfully");

        await transporter.verify();
		console.log("Nodemailer Connected successfully");

        app.listen(PORT, () => {
			console.log(`Server is running on port,  http://localhost:${PORT}`);
		});
    }
    catch(error) {
        console.error("Error starting the server:", error);
        await prisma.$disconnect();
        process.exit(1);
    }
}

serverFunction();
