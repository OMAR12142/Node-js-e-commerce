import mongoose from "mongoose";
import bcrypt from 'bcryptjs'
const userSchema = mongoose.Schema({
    firstname : {
        type: String,
        required: true,
        maxLength:25,
    },
    lastname : {
        type: String,
        required: true,
        maxLength:25,
    },
    email:{
        type:String,
        unique:[true,'this email already exists'],
        required:true,
        validate: {
            validator: function(v) {
                return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v);
            },
            message: props => `${props.value} is not a valid email address`
        },
    },
    password:{
        type:String,
        required:true,
        minlength: [8, 'Password must be at least 8 characters'],
        validate: {
                validator: function(v) {
                    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(v);
                },
                message: props => 
                    `${props.value} is not a strong password. Must contain uppercase, lowercase, number, and special character.`
            },
        },

        role:{
            type:String,
            enum:{
                values:['user','seller'],
                message: 'you must select a role'
            },
            default:"user"
        },
        resetPasswordOTP: {
            type: String,
            default: null,
        },
        resetPasswordExpiry: {
            type: Date,
            default: null,
        },


}, {timestamps:true})


userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next(); 
    const hashPassword = await bcrypt.hash(this.password, 10);
    this.password = hashPassword;
    next();
});


const userModel = mongoose.model('user',userSchema)
export default userModel