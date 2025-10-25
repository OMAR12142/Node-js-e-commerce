import jwt from "jsonwebtoken";
import userModel from "../models/user.js";
import bcrypt from "bcryptjs";
import { transporter } from "../helpers/mailHelper.js";
import crypto from "crypto";

const postUser = async(req, res) => {
    const user = req.body;
    try {
        const newUser = await userModel.create(user);
        return res
            .status(200)
            .json({ data: newUser, message: "User created successfully" });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const getAllUsers = async(req, res) => {
    try {
        const users = await userModel.find();
        return res
            .status(200)
            .json({ data: users, message: "Users retrieved successfully" });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const getUserById = async(req, res) => {
    const { id } = req.params;
    try {
        const user = await userModel.findById(id);
        if (!user) {
            return res.status(400).json({ message: "user not found" });
        }
        return res
            .status(200)
            .json({ data: user, message: "User retrieved successfully" });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const updateUserById = async(req, res) => {
    const { id } = req.params;
    const updated = {
        firstname: req.body.firstname,
        lastname: req.body.lastname,
        email: req.body.email,
    };
    try {
        const user = await userModel.findByIdAndUpdate(id, updated, { new: true });
        if (!user) {
            return res.status(400).json("user not found");
        }
        return res
            .status(200)
            .json({ data: user, message: "user was edited successfully" });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const deleteUserById = async(req, res) => {
    const { id } = req.params;
    try {
        const user = await userModel.findByIdAndDelete(id, { new: true });
        if (!user) {
            return res.status(400).json("user not found");
        }
        return res
            .status(200)
            .json({ data: user, message: "user was deleted successfully" });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const changePassword = async(req, res) => {
    const updated = {
        email: req.body.email,
        currentPassword: req.body.currentPassword,
        newPassword: req.body.newPassword,
    };
    try {
        const user = await userModel.findOne({ email: updated.email });
        if (!user) {
            return res.status(400).json("user not found");
        }
        const isMatch = await bcrypt.compare(
            updated.currentPassword,
            user.password
        );
        if (!isMatch) {
            return res.status(400).json({ message: "current password is invalid" });
        }
        return res
            .status(200)
            .json({
                newPassword: updated.newPassword,
                message: "password was changed successfully",
            });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const login = async(req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res
            .status(400)
            .json({ message: "you must provide email and password" });
    }
    const user = await userModel.findOne({ email });
    if (!user) {
        return res.status(401).json({ message: "invalid email or password" });
    }
    const isValid = bcrypt.compare(password, user.password);
    if (!isValid) {
        return res.status(401).json({ message: "invalid email or password" });
    }
    const token = jwt.sign({ email: user.email, id: user._id, role: user.role },
        process.env.SECRET, { expiresIn: "1h" }
    );
    res.status(200).json({ token });
};

const forgetPassword = async(req, res) => {
    const { email } = req.body;
    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "email is not found" });
        }
        const otp = crypto.randomInt(100000, 999999).toString();
        const expiry = Date.now() + 5 * 60 * 1000;
        user.resetPasswordOTP = otp;
        user.resetPasswordExpiry = expiry;
        await user.save({ validateBeforeSave: false });
        const mailOptions = {
            from: "projectsmaster22@gmail.com",
            to: email,
            subject: "رمز التحقق لإعادة تعيين كلمة المرور",
            text: `رمز التحقق الخاص بك هو: ${otp}. 
الرمز صالح لمدة 5 دقائق فقط.`,
            html: `
                <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                    <h2 style="color:#333;">إعادة تعيين كلمة المرور</h2>
                    <p>مرحباً <b>${user.name || ""}</b>,</p>
                    <p>لقد طلبت إعادة تعيين كلمة المرور. هذا هو رمز التحقق الخاص بك:</p>
                    <div style="font-size: 20px; font-weight: bold; margin: 10px 0; color:#2c3e50;">
                        ${otp}
                    </div>
                    <p>الرمز صالح لمدة <b>5 دقائق</b> فقط. إذا لم تطلب ذلك، تجاهل هذه الرسالة.</p>
                    <br/>
                    <p style="color:#777;">فريق الدعم</p>
                </div>
            `,
        };
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: "otp was sent successfully" });
    } catch (error) {
        res.status(500).json({ message: "failed sending otp", error });
    }
};

const resetPassword = async(req, res) => {
    const { email, otp, newPassword, confirmPassword } = req.body;
    try {
        if (!email || !otp || !newPassword || !confirmPassword) {
            return res.status(400).json({ message: "please check all inputs" })
        }
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "email not found" });
        }
        if (!user.resetPasswordOTP || !user.resetPasswordExpiry) {
            return res.status(400).json({ message: "invalid otp" });
        }
        if (Date.now() > user.resetPasswordExpiry.getTime()) {
            return res.status(400).json({ message: "OTP is expired" });
        }
        if (otp !== user.resetPasswordOTP) {
            return res.status(400).json({ message: "invalid otp" });
        }
        if (newPassword != confirmPassword) {
            return res.status(400).json({ message: "confirmed password is not matched" })
        }
        user.password = newPassword;
        await user.save();
        res.status(200).json({ message: "password was changed successfully" });
    } catch (err) {
        res.status(500).json({ message: "error while changing password", error: err.message });
    }
};

export {
    postUser,
    getAllUsers,
    getUserById,
    updateUserById,
    deleteUserById,
    changePassword,
    login,
    forgetPassword,
    resetPassword,
};