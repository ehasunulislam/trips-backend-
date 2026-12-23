import Stripe from "stripe"
import configur from "../config/configur"

export const stripe = new Stripe(configur.stripe_secret_key)