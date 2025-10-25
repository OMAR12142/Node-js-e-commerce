import cloudinary from 'cloudinary'
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
    cloud_name: "dtpacxvek",
    api_key: "815744779346659",
    api_secret: "Q23iQlvdej_Oqo3yN4yRM84fMOs",
});

export default cloudinary;