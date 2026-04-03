/// <reference path="../pb_data/types.d.ts" />
onRecordCreate((e) => {
  const internal = e.record.get("internal_marks") || 0;
  const classTest = e.record.get("class_test_marks") || 0;
  e.record.set("total_marks", internal + classTest);
  e.next();
}, "marks");

onRecordUpdate((e) => {
  const internal = e.record.get("internal_marks") || 0;
  const classTest = e.record.get("class_test_marks") || 0;
  e.record.set("total_marks", internal + classTest);
  e.next();
}, "marks");