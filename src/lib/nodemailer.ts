import nodemailer from "nodemailer";
import configur from "../config/configur";

export const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: configur.smtp_user,
        pass: configur.smtp_pass
    }
})