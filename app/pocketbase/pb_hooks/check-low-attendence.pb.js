/// <reference path="../pb_data/types.d.ts" />
// Check attendance percentage when attendance records are created or updated
onRecordAfterCreateSuccess((e) => {
  checkAttendanceThreshold(e);
}, "attendance");

onRecordAfterUpdateSuccess((e) => {
  checkAttendanceThreshold(e);
}, "attendance");

// Helper function to check if attendance is below 75% threshold
function checkAttendanceThreshold(e) {
  try {
    const studentId = e.record.get("studentId");
    const status = e.record.get("status");
    
    if (!studentId) {
      e.next();
      return;
    }

    // Find all attendance records for this student
    const attendanceRecords = $app.findRecordsByFilter(
      "attendance",
      "studentId = '" + studentId + "'",
      { sort: "-created" }
    );

    if (!attendanceRecords || attendanceRecords.length === 0) {
      e.next();
      return;
    }

    // Calculate attendance percentage
    let presentCount = 0;
    let totalCount = attendanceRecords.length;

    for (let i = 0; i < attendanceRecords.length; i++) {
      const record = attendanceRecords[i];
      if (record.get("status") === "present") {
        presentCount++;
      }
    }

    const attendancePercentage = (presentCount / totalCount) * 100;

    // Check if attendance is below 75% threshold
    if (attendancePercentage < 75) {
      // Log the low attendance alert
      console.log(
        "LOW ATTENDANCE ALERT: Student " + studentId + 
        " has " + attendancePercentage.toFixed(2) + "% attendance (" + 
        presentCount + "/" + totalCount + " sessions)"
      );

      // Try to find the student record to get contact info
      try {
        const student = $app.findRecordById("students", studentId);
        if (student) {
          const studentName = student.get("name") || "Student";
          const studentEmail = student.get("email");

          // Send notification email if email exists
          if (studentEmail) {
            const message = new MailerMessage({
              from: {
                address: $app.settings().meta.senderAddress,
                name: $app.settings().meta.senderName
              },
              to: [{ address: studentEmail }],
              subject: "Attendance Alert: Your attendance is below 75%",
              html: "<h2>Attendance Alert</h2>" +
                    "<p>Dear " + studentName + ",</p>" +
                    "<p>Your current attendance is <strong>" + attendancePercentage.toFixed(2) + "%</strong> (" + 
                    presentCount + " out of " + totalCount + " sessions attended).</p>" +
                    "<p>This is below the required 75% threshold. Please improve your attendance.</p>" +
                    "<p>If you have any questions, please contact your instructor.</p>"
            });
            $app.newMailClient().send(message);
          }
        }
      } catch (studentError) {
        // Student record not found, continue without email
        console.log("Could not find student record for ID: " + studentId);
      }
    }

    e.next();
  } catch (error) {
    console.log("Error checking attendance threshold: " + error.message);
    e.next();
  }
}