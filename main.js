
// ==============================
// كلاس الطالب
// ==============================
class Student {
    #name;
    #subject1;
    #subject2;
    #subject3;
    #attendance;

    constructor(name, subject1, subject2, subject3, attendance) {
        this.name = name;
        this.subject1 = subject1;
        this.subject2 = subject2;
        this.subject3 = subject3;
        this.attendance = attendance;
    }

    static validate(value, label) {
        const text = String(value).trim();
        const number = Number(text);

        if (text === "" || !Number.isFinite(number) || number < 0 || number > 100) {
            throw new Error(label + " لازم تكون رقم من 0 إلى 100");
        }
        return number;
    }

    set name(value) {
        if (!String(value).trim()) {
            throw new Error("من فضلك اكتب اسم الطالب");
        }
        this.#name = String(value).trim();
    }
    get name() { return this.#name; }

    set subject1(value) {
        this.#subject1 = Student.validate(value, "درجة المادة الأولى");
    }
    get subject1() { return this.#subject1; }

    set subject2(value) {
        this.#subject2 = Student.validate(value, "درجة المادة الثانية");
    }
    get subject2() { return this.#subject2; }

    set subject3(value) {
        this.#subject3 = Student.validate(value, "درجة المادة الثالثة");
    }
    get subject3() { return this.#subject3; }

    set attendance(value) {
        this.#attendance = Student.validate(value, "نسبة الحضور");
    }
    get attendance() { return this.#attendance; }

    get average() {
        return (this.#subject1 + this.#subject2 + this.#subject3) / 3;
    }
}

// ==============================
// عناصر الصفحة والمصفوفة
// ==============================
let studentsList = [];

const studentNameInput = document.getElementById("studentName");
const subject1Input = document.getElementById("subject1");
const subject2Input = document.getElementById("subject2");
const subject3Input = document.getElementById("subject3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");
const studentsContainer = document.getElementById("studentsContainer");
const errorMessage = document.getElementById("errorMessage");
const finalReport = document.getElementById("finalReport");

const allInputs = [
    studentNameInput, subject1Input, subject2Input,
    subject3Input, attendanceInput
];

// حماية النصوص عند عرضها
function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// تحديد حالة الطالب
function getLevel(average) {
    if (average >= 50) return { css: "pass", label: "ناجح" };
    if (average >= 40) return { css: "mercy", label: "مستحق للرأفة" };
    return { css: "fail", label: "راسب" };
}

// ==============================
// عرض الطلاب
// ==============================
function displayStudents() {
    if (studentsList.length === 0) {
        studentsContainer.innerHTML =
            '<li class="list-group-item text-muted">لسه مفيش طلاب</li>';
        return;
    }

    studentsContainer.innerHTML = studentsList.map(function (student, index) {
        const level = getLevel(student.average);

        return `
            <li class="list-group-item student-item ${level.css}">
                <div class="d-flex justify-content-between">
                    <strong>${index + 1}. ${escapeHTML(student.name)}</strong>
                    <span class="badge-level">${level.label}</span>
                </div>
                <small>
                    المادة الأولى: ${student.subject1} |
                    المادة الثانية: ${student.subject2} |
                    المادة الثالثة: ${student.subject3} |
                    الحضور: ${student.attendance}%
                </small>
                <div>المتوسط: <strong>${student.average.toFixed(2)}</strong></div>
            </li>
        `;
    }).join("");
}

// ==============================
// إضافة طالب
// ==============================
addStudentBtn.addEventListener("click", function () {
    try {
        errorMessage.textContent = "";

        const student = new Student(
            studentNameInput.value,
            subject1Input.value,
            subject2Input.value,
            subject3Input.value,
            attendanceInput.value
        );

        studentsList.push(student);
        displayStudents();

        allInputs.forEach(function (input) {
            input.value = "";
        });

        finalReport.innerHTML = "";
        studentNameInput.focus();

    } catch (error) {
        errorMessage.textContent = "⚠️ " + error.message;
    }
});

// مسح رسالة الخطأ عند الكتابة
allInputs.forEach(function (input) {
    input.addEventListener("input", function () {
        errorMessage.textContent = "";
    });
});

// ==============================
// لجنة الرأفة
// ==============================
mercyBtn.addEventListener("click", function () {
    errorMessage.textContent = "";

    if (studentsList.length === 0) {
        finalReport.innerHTML = "<p>أضيفي طلاب الأول عشان نعمل التقرير ♡</p>";
        return;
    }

    // Filter: اختيار الطلاب المستحقين للرأفة
    const weakStudents = studentsList.filter(function (student) {
        return student.average >= 40 && student.average < 50;
    });

    // Map: إضافة 5 درجات للطلاب المستحقين
    const updatedStudents = weakStudents.map(function (student) {
        return {
            name: student.name,
            oldAverage: student.average,
            newAverage: Math.min(student.average + 5, 100)
        };
    });

    // حساب متوسط كل الطلاب بعد تطبيق الرأفة
    const totalAfterMercy = studentsList.reduce(function (total, student) {
        const isEligible = student.average >= 40 && student.average < 50;
        const newAverage = isEligible
            ? Math.min(student.average + 5, 100)
            : student.average;

        return total + newAverage;
    }, 0);

    const generalAverage = totalAfterMercy / studentsList.length;

    // تجهيز تفاصيل التقرير
    let details = "";

    if (updatedStudents.length === 0) {
        details = "<p>لا يوجد طلاب مستحقون للرأفة حاليًا ♡</p>";
    } else {
        details = `
            <ul>
                ${updatedStudents.map(function (student) {
                    return `
                        <li>
                            <strong>${escapeHTML(student.name)}</strong>:
                            قبل الرأفة ${student.oldAverage.toFixed(2)}
                            ← بعد الرأفة ${student.newAverage.toFixed(2)}
                        </li>
                    `;
                }).join("")}
            </ul>
        `;
    }

    // عرض التقرير
    finalReport.innerHTML = `
        <h5>🌸 التقرير النهائي</h5>
        <p>عدد الطلاب الكلي: <strong>${studentsList.length}</strong></p>
        <p>عدد الطلاب المستحقين للرأفة: <strong>${updatedStudents.length}</strong></p>
        <p>المتوسط العام بعد الرأفة: <strong>${generalAverage.toFixed(2)}</strong></p>
        <hr>
        <h6>تفاصيل الطلاب المستحقين:</h6>
        ${details}
    `;
});

// عرض القائمة عند فتح الصفحة
displayStudents();
