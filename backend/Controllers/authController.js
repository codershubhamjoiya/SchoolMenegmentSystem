import connection from "../server.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

function login(req, res) {
    let email = req.body.email;
    let password = req.body.password;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }
    connection.query(
        "SELECT * FROM admin WHERE email = ?",[email],function(error, result){
            if (error) {
                return res.status(500).json(error);
            }
            if (result.length === 0) {
                return res.status(401).json({
                    message: "Invalid Email or Password"
                });
            }
            let admin = result[0];
            bcrypt.compare(
                password,
                admin.password,
                function(error, isMatch) {
                    if (error) {
                        return res.status(500).json(error);
                    }
                    if (!isMatch) {
                        return res.status(401).json({
                            message: "Invalid Email or Password"
                        });
                    }
                    let token = jwt.sign(
                        {
                            id: admin.id,
                            email: admin.email
                        },
                        process.env.JWT_SECRET,
                        {
                            expiresIn: "1d"
                        }
                    );

                    res.json({
                        message: "Login Successfully",
                        token: token,
                        admin: {
                            id: admin.id,
                            name: admin.name,
                            email: admin.email
                        }
                    });

                }
            );

        }
    );
}

export { login };
