import connection from "../server.js";

function getExams(req,res){
    connection.query(`select * from exams`,function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json(result)
        }
    })
}

function createExam(req,res){
    let examName = req.body.exam_name
    let className = req.body.class_name
    let subject = req.body.subject 
    let examDate = req.body.exam_date 
    let totMarks = req.body.total_marks 

    connection.query(`insert into exams (exam_name,class_name,subject,exam_date,total_marks) values(?,?,?,?,?)`,[examName,className,subject,examDate,totMarks],function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json(
                {
                    messagec: "Exam inserted successfully",
                    data : result
                }
            )
        }
    })
}

function editExam(req,res){
    let userId = req.params.id
    let examName = req.body.exam_name
    let className = req.body.class_name
    let subject = req.body.subject 
    let examDate = req.body.exam_date 
    let totMarks = req.body.total_marks 

    connection.query(`update exams set 
        exam_name = ?,
        class_name = ?,
        subject = ?,
        exam_date = ?,
        total_marks = ?

        where id = ?
        `,[examName,className,subject,examDate,totMarks,userId],function(error,result){
            if(error){
                res.json(error)
            }
            else{
                res.json({
                    message : "Data updated successfully",
                    data : result
                })
            }
        })
}

function deleteExam(req,res){
    let userId = req.params.id

    connection.query('delete from exams where id = ?',[userId],function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json({
                message : "Data deleted succcessfully",
                data : result
            })
        }
    })
}


export {getExams,createExam,editExam,deleteExam}