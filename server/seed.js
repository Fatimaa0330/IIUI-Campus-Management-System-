import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Course from "./models/Course.js";
import Complaint from "./models/Complaint.js";
import Announcement from "./models/Announcement.js";
import Timetable from "./models/Timetable.js";
import Attendance from "./models/Attendance.js";
import Result from "./models/Result.js";

dotenv.config();

async function addUser(data, plainPassword) {
  let user = await User.findOne({ email: data.email });
  if (!user) user = await User.create({ ...data, password: await bcrypt.hash(plainPassword, 10) });
  return user;
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  // ---- Accounts ----
  await addUser({ name: "IIUI Administrator", email: "admin@iiu.edu.pk", role: "admin", department: "Administration" }, "Admin123");
  const demoStudent = await addUser({ name: "Demo Student", email: "student@iiu.edu.pk", role: "user", rollNo: "007700", department: "Software Engineering", semester: 5, phone: "0300-1111111" }, "Student123");

  const students = [
    { name: "Fatima Saher", email: "fatima.saher@iiu.edu.pk", rollNo: "007722", semester: 5 },
    { name: "Khadija Ahmed", email: "khadija.ahmed@iiu.edu.pk", rollNo: "004696", semester: 5 },
    { name: "Shahnoor Manzoor", email: "shahnoor.manzoor@iiu.edu.pk", rollNo: "007715", semester: 5 },
    { name: "Faryal Ali", email: "faryal.ali@iiu.edu.pk", rollNo: "004733", semester: 5 },
    { name: "Areesha Tariq", email: "areesha.tariq@iiu.edu.pk", rollNo: "004853", semester: 5 },
    { name: "Hamza Khan", email: "hamza.khan@iiu.edu.pk", rollNo: "005101", semester: 3, department: "Computer Science" },
    { name: "Ayesha Noor", email: "ayesha.noor@iiu.edu.pk", rollNo: "005230", semester: 3, department: "Computer Science" },
    { name: "Bilal Ahmed", email: "bilal.ahmed@iiu.edu.pk", rollNo: "006012", semester: 1, department: "Electrical Engineering", status: "Inactive" }
  ];
  for (const item of students) await addUser({ ...item, role: "user", phone: "0300-0000000" }, "Student123");

  const faculty = [
    { name: "Dr. Imran Malik", email: "imran.malik@iiu.edu.pk", employeeId: "FAC-101", designation: "Associate Professor", department: "Software Engineering" },
    { name: "Ms. Sana Rauf", email: "sana.rauf@iiu.edu.pk", employeeId: "FAC-102", designation: "Lecturer", department: "Software Engineering" },
    { name: "Mr. Usman Tariq", email: "usman.tariq@iiu.edu.pk", employeeId: "FAC-103", designation: "Assistant Professor", department: "Computer Science" }
  ];
  for (const item of faculty) await addUser({ ...item, role: "faculty", phone: "051-9000000" }, "Faculty123");

  // ---- Courses ----
  const starterCourses = [
    { code: "CS-221", title: "Data Structures", teacher: "Dr. Imran Malik", credits: 3, semester: 3 },
    { code: "CS-221-L", title: "Data Structures Lab", teacher: "Ms. Sana Rauf", credits: 1, semester: 3 },
    { code: "CS-352", title: "Information Security", teacher: "Mr. Usman Tariq", credits: 3, semester: 5 },
    { code: "SE-385", title: "Web Frameworks", teacher: "Ms. Sana Rauf", credits: 3, semester: 5 }
  ];
  const courseDocs = [];
  for (const course of starterCourses) {
    let doc = await Course.findOne({ code: course.code });
    if (!doc) doc = await Course.create(course);
    courseDocs.push(doc);
  }

  // ---- Timetable ----
  if ((await Timetable.countDocuments()) === 0) {
    await Timetable.insertMany([
      { course: courseDocs[0]._id, day: "Monday", startTime: "09:00", endTime: "10:30", room: "B-101", teacher: "Dr. Imran Malik" },
      { course: courseDocs[3]._id, day: "Monday", startTime: "11:00", endTime: "12:30", room: "B-204", teacher: "Ms. Sana Rauf" },
      { course: courseDocs[2]._id, day: "Tuesday", startTime: "10:00", endTime: "11:30", room: "A-305", teacher: "Mr. Usman Tariq" },
      { course: courseDocs[1]._id, day: "Wednesday", startTime: "13:00", endTime: "15:00", room: "Lab-2", teacher: "Ms. Sana Rauf" },
      { course: courseDocs[0]._id, day: "Thursday", startTime: "09:00", endTime: "10:30", room: "B-101", teacher: "Dr. Imran Malik" },
      { course: courseDocs[3]._id, day: "Friday", startTime: "08:30", endTime: "10:00", room: "B-204", teacher: "Ms. Sana Rauf" }
    ]);
  }

  // ---- Announcements ----
  if ((await Announcement.countDocuments()) === 0) {
    await Announcement.insertMany([
      { title: "Mid-term exams schedule", message: "Mid-term exams will start from the second week of next month. Check your timetable for details.", audience: "All" },
      { title: "Project submission", message: "Web Frameworks semester projects must be submitted before the deadline given by the course teacher.", audience: "Students" },
      { title: "Faculty meeting", message: "A faculty meeting will be held on Friday in the conference room.", audience: "Faculty" }
    ]);
  }

  // ---- Complaints, attendance and results for the demo student ----
  if ((await Complaint.countDocuments()) === 0) {
    await Complaint.insertMany([
      { user: demoStudent._id, subject: "Projector not working in B-101", description: "The projector in room B-101 has not worked for two weeks.", status: "Pending" },
      { user: demoStudent._id, subject: "Library timing", description: "Please extend the library timing during exams.", status: "In Progress" },
      { user: demoStudent._id, subject: "Wi-Fi issue in hostel", description: "Internet is very slow in the evening.", status: "Resolved", response: "Router has been replaced. Please report again if the problem continues." }
    ]);
  }
  if ((await Attendance.countDocuments({ user: demoStudent._id })) === 0) {
    await Attendance.insertMany(courseDocs.map((course, i) => ({ user: demoStudent._id, course: course._id, present: 18 - i, total: 20 })));
  }
  if ((await Result.countDocuments({ user: demoStudent._id })) === 0) {
    await Result.insertMany([
      { user: demoStudent._id, course: courseDocs[0]._id, marks: 86, grade: "A", points: 4 },
      { user: demoStudent._id, course: courseDocs[2]._id, marks: 78, grade: "B+", points: 3.5 },
      { user: demoStudent._id, course: courseDocs[3]._id, marks: 91, grade: "A", points: 4 }
    ]);
  }

  console.log("Demo accounts, courses, timetable, announcements and complaints are ready.");
  await mongoose.disconnect();
}

seed().catch(error => {
  console.log(error);
  process.exit(1);
});
