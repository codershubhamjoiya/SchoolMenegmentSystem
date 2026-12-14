import connection from "../server.js"

function getTeacher(req,res){
    connection.query("select * from teachers",function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json(result)
        }
    })
}

function createTeacher(req,res){

    let username = req.body.name
    let userEmail = req.body.email
    let userPhone = req.body.phone
    let userSubject = req.body.subject
    let userQualif = req.body.qualification
    let joinDate = req.body.join_date
    let userStatus  = req.body.status

    connection.query(`insert into teachers (name,email,phone,subject,qualification,joining_date,status) values (?,?,?,?,?,?,?)`,[
        username,
        userEmail,
        userPhone,
        userSubject,
        userQualif,
        joinDate,
        userStatus
        ],function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json(result)
        }
    })
}

function editTeacher(req,res){
    let userId = req.params.id
    let username = req.body.name
    let userEmail = req.body.email
    let userPhone = req.body.phone
    let userSubject = req.body.subject
    let userQualif = req.body.qualification
    let joinDate = req.body.joining_date
    let userStatus  = req.body.status

    connection.query(`update teachers set
        name = ?,
        email = ?,
        phone = ?,
        subject = ?,
        qualification = ?,
        joining_date = ?,
        status = ?

        where id = ?
        `,[
           username,
           userEmail, 
           userPhone,
           userSubject,
           userQualif,
           joinDate,
           userStatus,
           userId
        ],function(error,result){
            if(error){
                res.json(error)
            }
            else{
                res.json(result)
            }
    })
}

function deleteTeacher(req,res){
    let userId = req.params.id

    connection.query(`delete from teachers where id = ?`,[userId],function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json(result)
        }
    })
}



export {getTeacher,createTeacher,editTeacher, deleteTeacher}