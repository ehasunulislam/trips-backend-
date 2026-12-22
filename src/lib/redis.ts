import { createClient } from "redis";
import configur from "../config/configur";

export const redisClient = createClient({
    username: configur.redis_user,
    password: configur.redis_password,
    socket: {
        host: configur.redis_host,
        port: Number(configur.redis_port)
    }
})