// Password ko bcrypt se securely hash karne ka helper
const bcrypt=require('bcrypt')


const hashPassword=async(password)=>{
    // 10 rounds ka salt generate karke password hash kar rahe hain
    const salt=await bcrypt.genSalt(10);
    return await bcrypt.hash(password,salt)
}

module.exports=hashPassword;