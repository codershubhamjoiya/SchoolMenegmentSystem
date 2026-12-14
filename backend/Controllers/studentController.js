import connection from "../server.js"

function getStudent(req,res){
    connection.query("select * from students",function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json(result)
        }
    })
}

function createStudent(req,res) {
    
        let {name,roll,email,phone,class_name,gender,address,status} = req.body;
    connection.query("INSERT INTO students (name, roll, email, phone, class_name, gender, address, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [name, roll, email, phone, class_name, gender, address, status],function(error,result){
            if(error){
                res.json(error)
            }
            else{
                res.json(result)
            }
    })
}

function editStudent(req, res) {

    let userId = req.params.id
    let username = req.body.name
    let userRoll = req.body.roll
    let userEmail = req.body.email
    let userPhone = req.body.phone
    let userClass = req.body.class_name
    let userGender = req.body.gender
    let userAddress = req.body.address
    let userStatus = req.body.status

    connection.query(
        `UPDATE students SET 
            name = ?,
            roll = ?,
            email = ?,
            phone = ?,
            class_name = ?,
            gender = ?,
            address = ?,
            status = ?
        WHERE id = ?`,
        
        [
            username,
            userRoll,
            userEmail,
            userPhone,
            userClass,
            userGender,
            userAddress,
            userStatus,
            userId
        ],

        function(error, result) {

            if(error) {
                res.json(error)
            }
            else {
                res.json({
                    message: "Student updated successfully",
                    data: result
                })
            }

        }
    )
}


function deleteStudent(req,res){
    let userId = req.params.id

    connection.query(`delete from students where id = ${userId}`,function(error,result){
            if(error){
                res.json(error)
            }
            else{
                res.json({
                    message : "student data deleted successfully",
                    data : result
                })
            }
    })
}



export {getStudent,createStudent,editStudent,deleteStudent}