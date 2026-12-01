import {redis} from "../index.js"
import Redis from "ioredis";
import { Queue } from "bullmq"; 

const connection= new Redis("redis://localhost:6379",{maxRetriesPerRequest:null})
const emailque= new Queue('emailqueue',{connection})

export default emailque;