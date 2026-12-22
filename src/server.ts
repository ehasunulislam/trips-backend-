import app from "./app";
import configur from "./config/configur";
import { prisma } from "./lib/prisma";

const PORT = configur.port || 5000;


const serverFunction = async() => {
    try {
        await prisma.$connect();
		console.log("Connected to the database successfully.");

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
