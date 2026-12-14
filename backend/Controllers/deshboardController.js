
import connection from "../server.js";

function getDashboard(req, res) {

    connection.query(
        "SELECT COUNT(*) AS total_students FROM students",
        function(error, students) {
            if (error) return res.json(error);
            connection.query(
                "SELECT COUNT(*) AS total_teachers FROM teachers",
                function(error, teachers) {
                    if (error) return res.json(error);
                    connection.query(
                        "SELECT COUNT(*) AS total_classes FROM classes",
                        function(error, classes) {
                            if (error) return res.json(error);
                            connection.query(
                                `SELECT SUM(status = 'Present') AS present,SUM(status = 'Absent') AS absent FROM attendance WHERE date = CURDATE()`,
                                function(error, attendance) {
                                    if (error) return res.json(error);
                                    connection.query(
                                        `SELECT
                                            SUM(amount) AS total_fees,
                                            SUM(CASE WHEN status = 'Paid'
                                            THEN amount ELSE 0 END) AS collected_fees,
                                            SUM(CASE WHEN status = 'Pending'
                                            THEN amount ELSE 0 END) AS pending_fees
                                         FROM fees`,
                                        function(error, fees) {
                                            if (error) return res.json(error);
                                            res.json({
                                                students: students[0].total_students,
                                                teachers: teachers[0].total_teachers,
                                                classes: classes[0].total_classes,
                                                attendance: attendance[0],
                                                fees: fees[0]
                                            });

                                        }
                                    );

                                }
                            );

                        }
                    );

                }
            );

        }
    );

}

export { getDashboard };
