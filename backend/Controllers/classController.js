import connection from "../server.js"

function getClass(req,res){
    connection.query(` SELECT
            classes.id,
            classes.class_name,
            classes.section,
            teachers.name AS teacher_name,
            classes.room_no
        FROM classes
        JOIN teachers
        ON classes.teacher_id = teachers.id
    `,function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json(result)
        }
    })
}


function createClass(req, res) {

    console.log("Received Data:", req.body);

    let class_name = req.body.className;
    let section = req.body.section;
    let teacher_id = req.body.teacherId;
    let room_no = req.body.roomNo;

    console.log(class_name, section, teacher_id, room_no);

    connection.query(
        `INSERT INTO classes
        (class_name, section, teacher_id, room_no)
        VALUES (?,?,?,?)`,
        [class_name, section, teacher_id, room_no],
        function(error, result) {
            if (error) {
                return res.json(error);
            }

            res.json({
                message: "Class added successfully",
                data: result
            });
        });
}

function editClass(req,res){
    let userId = req.params.id
    let class_name = req.body.className;
    let section = req.body.section;
    let teacher_id = req.body.teacherId;
    let room_no = req.body.roomNo;

    connection.query(`update classes set
        class_name = ?,
        section = ?,
        teacher_id = ?,
        room_no = ?

        where id = ?
        `,[
            class_name,
            section,
            teacher_id,
            room_no,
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

function dltClass(req,res){
    let userId = req.params.id

    connection.query("delete from classes where id = ?",[userId],function(error,result){
        if(error){
            res.json(error)
        }
        else{
            res.json(
                {
                    message : "Data deleted successfully",
                    data : result
                }
            )
        }
    })
}




export {getClass,createClass,editClass,dltClass}