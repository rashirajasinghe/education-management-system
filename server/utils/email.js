const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send email function
const sendEmail = async (emailOptions) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"Education LMS" <${process.env.EMAIL_USER}>`,
      to: emailOptions.to,
      subject: emailOptions.subject,
      html: emailOptions.html,
      text: emailOptions.text
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email sending error:', error);
    throw error;
  }
};

// Send welcome email
const sendWelcomeEmail = async (user) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Welcome to Education LMS!</h2>
      <p>Hello ${user.firstName},</p>
      <p>Welcome to our learning management system! We're excited to have you join our community.</p>
      <p>Your account has been created successfully. You can now:</p>
      <ul>
        <li>Browse and enroll in courses</li>
        <li>Track your learning progress</li>
        <li>Connect with instructors and fellow students</li>
        <li>Access AI-powered learning features</li>
      </ul>
      <p>If you have any questions, feel free to contact our support team.</p>
      <p>Happy learning!</p>
      <p>Best regards,<br>The Education LMS Team</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: 'Welcome to Education LMS!',
    html
  });
};

// Send course enrollment confirmation
const sendEnrollmentEmail = async (user, course) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Course Enrollment Confirmation</h2>
      <p>Hello ${user.firstName},</p>
      <p>You have successfully enrolled in the course: <strong>${course.title}</strong></p>
      <p>Course Details:</p>
      <ul>
        <li><strong>Instructor:</strong> ${course.instructor.firstName} ${course.instructor.lastName}</li>
        <li><strong>Duration:</strong> ${course.duration} weeks</li>
        <li><strong>Level:</strong> ${course.level}</li>
        <li><strong>Category:</strong> ${course.category}</li>
      </ul>
      <p>You can now access the course materials and start learning!</p>
      <p>Good luck with your studies!</p>
      <p>Best regards,<br>The Education LMS Team</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: `Enrolled in ${course.title}`,
    html
  });
};

// Send assignment reminder
const sendAssignmentReminder = async (user, assignment, course) => {
  const dueDate = new Date(assignment.dueDate).toLocaleDateString();
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Assignment Reminder</h2>
      <p>Hello ${user.firstName},</p>
      <p>This is a reminder that you have an upcoming assignment:</p>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <h3>${assignment.title}</h3>
        <p><strong>Course:</strong> ${course.title}</p>
        <p><strong>Due Date:</strong> ${dueDate}</p>
        <p><strong>Points:</strong> ${assignment.points}</p>
        <p><strong>Description:</strong> ${assignment.description}</p>
      </div>
      <p>Please make sure to submit your assignment before the due date.</p>
      <p>Good luck!</p>
      <p>Best regards,<br>The Education LMS Team</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: `Assignment Reminder: ${assignment.title}`,
    html
  });
};

// Send grade notification
const sendGradeNotification = async (user, grade, assignment, course) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Grade Posted</h2>
      <p>Hello ${user.firstName},</p>
      <p>Your grade has been posted for the assignment: <strong>${assignment.title}</strong></p>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <h3>Grade Details</h3>
        <p><strong>Course:</strong> ${course.title}</p>
        <p><strong>Assignment:</strong> ${assignment.title}</p>
        <p><strong>Score:</strong> ${grade.pointsEarned}/${grade.pointsPossible} (${grade.percentage}%)</p>
        <p><strong>Letter Grade:</strong> ${grade.letterGrade}</p>
        ${grade.feedback ? `<p><strong>Feedback:</strong> ${grade.feedback}</p>` : ''}
      </div>
      <p>Keep up the great work!</p>
      <p>Best regards,<br>The Education LMS Team</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: `Grade Posted: ${assignment.title}`,
    html
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendEnrollmentEmail,
  sendAssignmentReminder,
  sendGradeNotification
};
