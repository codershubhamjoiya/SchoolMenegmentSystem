import connection from "../server.js";

function getFees(req,res){
    connection.query(  `select fees.*,students.name as student_name from fees left join students on fees.student_id = students.id`,function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json(result)
        }
    })
}

function createFees(req,res){
    let studentId = req.body.student_id 
    let feeAmount = req.body.amount 
    let feeStatus = req.body.status 
    let paymentDate = req.body.payment_date 

    connection.query(`insert into fees (student_id,amount,status,payment_date) values(?,?,?,?)`,[studentId,feeAmount,feeStatus,paymentDate],function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json({
                message : "Data inserted successfully",
                data : result
            }
        )}
    })
}

function editFees(req,res){
    let userId = req.params.id
    let studentId = req.body.student_id 
    let feeAmount = req.body.amount 
    let feeStatus = req.body.status 
    let paymentDate = req.body.payment_date

    connection.query("update fees set student_id = ?, amount = ?, status = ?, payment_date = ? where id = ?",[studentId,feeAmount,feeStatus,paymentDate,userId],function(error,result){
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


function deleteFees(req,res){
    let userId = req.params.id

    connection.query('delete from fees where id = ?',[userId],function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json({
                message : "fees delete successfully",
                data : result
            })
        }
    })
}

function feesSummary(req,res){
    connection.query(`SELECT COUNT(*) AS total_records,COALESCE(SUM(amount), 0) AS total_fees,COALESCE(SUM(CASE WHEN status = 'Paid' THEN amount ELSE 0 END), 0) AS collected_fees,COALESCE(SUM(CASE WHEN status = 'Pending' THEN amount ELSE 0 END), 0) AS pending_fees FROM fees;`,function(error,result){
            if(error){
                res.json(error)
            }
            else{
                res.json({
                    message : "this is students summary",
                    data : result
                })
            }
        })
}




export {getFees,createFees,editFees,deleteFees,feesSummary}