/// <reference path="../pb_data/types.d.ts" />
onRecordAfterCreateSuccess((e) => {
  // Only process absence records
  if (e.record.get("status") !== "absent") {
    e.next();
    return;
  }

  try {
    // Fetch student record
    const studentId = e.record.get("student_id");
    const student = $app.findRecordById("students", studentId);
    
    if (!student) {
      console.log("Student not found for attendance record");
      e.next();
      return;
    }

    // Get parent phone from student record
    const parentPhone = student.get("parent_email");
    if (!parentPhone) {
      console.log("Parent phone not found for student");
      e.next();
      return;
    }

    // Construct message
    const studentName = student.get("name");
    const attendanceDate = e.record.get("date");
    const message = "Absence Alert: " + studentName + " was marked absent on " + attendanceDate + ". Please contact the school for more details.";

    // Call backend SMS endpoint
    const httpClient = new http.Client();
    const req = new http.Request({
      url: "http://localhost:8090/api/send-sms",
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        phone: parentPhone,
        message: message
      })
    });

    try {
      const res = httpClient.send(req);
      console.log("SMS request sent, status: " + res.statusCode);
    } catch (httpErr) {
      console.log("HTTP error sending SMS: " + httpErr.message);
    }

    // Create notification record
    const notification = new Record("notifications", {
      student_id: studentId,
      parent_phone: parentPhone,
      message: message,
      status: "pending",
      school_id: e.record.get("school_id")
    });

    try {
      $app.save(notification);
      console.log("Notification record created");
    } catch (saveErr) {
      console.log("Error creating notification record: " + saveErr.message);
    }

  } catch (err) {
    console.log("Error in send-absence-sms hook: " + err.message);
  }

  e.next();
}, "attendance");