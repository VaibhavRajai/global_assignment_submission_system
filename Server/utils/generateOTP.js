// Email verification aur password reset ke liye random OTP generate karne ka helper
const generateOTP=()=>{
    return Math.floor(10000+Math.random()*900000).toString()
}

module.exports=generateOTP