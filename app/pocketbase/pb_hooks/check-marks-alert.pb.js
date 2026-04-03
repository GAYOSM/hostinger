/// <reference path="../pb_data/types.d.ts" />
onRecordAfterUpdateSuccess((e) => {
  // Only process finalized marks with low scores
  if (e.record.get("status") !== "finalized") {
    e.next();
    return;
  }

  const totalMarks = e.record.get("total_marks");
  if (!totalMarks || totalMarks >= 40) {
    e.next();
    return;
  }

  try {
    // Fetch student record
    const studentId = e.record.get("student_id");
    const student = $app.findRecordById("students", studentId);
    
    if (!student) {
      console.log("Student not found for marks record");
      e.next();
      return;
    }

    // Fetch subject record
    const subjectId = e.record.get("subject_id");
    const subject = $app.findRecordById("subjects", subjectId);
    const subjectName = subject ? subject.get("subject_name") : "Unknown Subject";

    // Get parent phone
    const parentPhone = student.get("parent_email");
    if (!parentPhone) {
      console.log("Parent phone not found for student");
      e.next();
      return;
    }

    // Construct message
    const studentName = student.get("name");
    const message = "Low Marks Alert: " + studentName + " scored " + totalMarks + "/100 in " + subjectName + ". Please review and provide support.";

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
      console.log("Notification record created for low marks");
    } catch (saveErr) {
      console.log("Error creating notification record: " + saveErr.message);
    }

  } catch (err) {
    console.log("Error in check-marks-alert hook: " + err.message);
  }

  e.next();
}, "marks");