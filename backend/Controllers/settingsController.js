import connection from "../server.js";


function getSetting(req,res){
    connection.query(`select id, name, email, school_name,school_email, phone, academic_year,address from admin WHERE id = 1`),function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json(result[0] || {});
        }
    }
}

function updateSetting(req, res) {
    let name = req.body.name;
    let email = req.body.email;
    let school_name = req.body.school_name;
    let school_email = req.body.school_email;
    let phone = req.body.phone;
    let academic_year = req.body.academic_year;
    let address = req.body.address;
    
    connection.query(
        `update admin set
        name = ?,
        email = ?,
        school_name = ?,
        school_email = ?,
        phone = ?,
        academic_year = ?,
        address = ?
        where id = 1`,[name,email,school_name,school_email,phone,academic_year,address],function(error, result) {
            if(error) {
                return res.json(error);
            }

            res.json({
                message: "Settings Updated Successfully",
                result: result
            });
        }
    );
}




export {getSetting,updateSetting}