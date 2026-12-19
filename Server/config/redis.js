// Redis client setup kar rahe hain OTP aur session caching ke liye
const {createClient}=require('redis')

const redisClient=createClient({
    uri:process.env.REDIS_URL
})
// Redis mein koi error aaye toh console par dikha do
redisClient.on("error",(err)=>{
    console.error("Redis Error",err)
})
redisClient.on("connect",()=>{
    console.log("Redis connected")
})

// Server start hone par Redis se connect karne ka helper function
const connectRedis=async()=>{
    try{
        await redisClient.connect()
    }
    catch(error){
        console.error("Redis Connection Failed");
        console.error(err);
        process.exit(1);
    }
}
module.exports={
    redisClient,connectRedis
}