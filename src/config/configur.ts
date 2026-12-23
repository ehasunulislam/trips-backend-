import dotenv from "dotenv";
import path from "path";

dotenv.config({
    path: path.join(process.cwd(), ".env")
});


export default {
	node_env: process.env.NODE_ENV,
    port: process.env.PORT,
    databaseUrl: process.env.DATABASE_URL,
    app_url: process.env.APP_URL,
	client_url: process.env.CLIENT_URL,
    
    jwt_access_secret: process.env.JWT_ACCESS_SECRET!,
	jwt_refresh_secret: process.env.JWT_REFRESH_SECRET!,
	jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN!,
	jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN!,

    redis_user: process.env.REDIS_USER!,
	redis_password: process.env.REDIS_PASS!,
	redis_host: process.env.REDIS_HOST!,
	redis_port: process.env.REDIS_PORT!,

    smtp_user: process.env.SMTP_USER!,
	smtp_pass: process.env.SMTP_PASS!,
	email_sender: process.env.EMAIL_SERNDER!,

	google_client_id: process.env.GOOGL_E_CLIENT_ID!,

	cloudinary_cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
	cloudinary_api_key: process.env.CLOUDINARY_API_KEY!,
	cloudinary_api_secret: process.env.CLOUDINARY_API_SECRET!,

	stripe_secret_key: process.env.STRIPE_SECRET_KEY!,
	stripe_publish_key: process.env.STRIPE_PUBLISH_KEY!,
}