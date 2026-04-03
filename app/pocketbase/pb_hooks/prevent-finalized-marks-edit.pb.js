/// <reference path="../pb_data/types.d.ts" />
onRecordUpdate((e) => {
  if (e.record.get("status") === "finalized") {
    throw new BadRequestError("Cannot edit finalized marks");
  }
  e.next();
}, "marks");