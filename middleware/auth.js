import jwt from "jsonwebtoken";

const auth = async(req, res, next) => {
    const { authorization } = req.headers;

    if (!authorization) {
        return res.status(401).json({ message: "you must login first" });
    }

    try {
        const token = authorization.startsWith("Bearer ") ?
        authorization.split(" ")[1] :
        authorization;
        const decoded = jwt.verify(token, process.env.SECRET);
        req.id = decoded.id;
        req.role = decoded.role;
        next();
    } catch (error) {
        res.status(401).json({ message: "Unauthorized" });
    }
};

const restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.role)) {
            return res.status(403).json({ message: "you don't have permission" });
        }
        next();
    };
};

export { auth, restrictTo };