import connection from "../server.js"

function getAttendance(req, res) {

    let date = req.query.date;
    let class_name = req.query.class_name;

    console.log("Date:", date);
    console.log("Class:", class_name);

    connection.query(
        "select * from attendance where date = ? and class_name = ?",
        [date, class_name],
        function(error, result) {

            if (error) {
                return res.json(error)
            }else{
            res.json(result)
        }
    })
}

function createAttendance(req,res){
    let date = req.body.date
    let className = req.body.class_name 
    let studentId = req.body.student_id 
    let status = req.body.status
    
    connection.query("insert into attendance (date,class_name,student_id,status) values (?,?,?,?) ",[date,className,studentId,status],function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json(result)
        }
    })
}

function attendSummary(req, res) {

    connection.query(`
        select
        count(*) as total_students,
        sum(status = 'present') as present,
        sum(status = 'absent') as absent
        from attendance
        where date = CURDATE()
    `, function(error, result) {

        if (error) {
            return res.json(error);
        }else{

            res.json(result);
        }
    });
}

export { getAttendance,createAttendance, attendSummary }