const nodeMailer = require("nodemailer");
const dotenv = require("dotenv");

//!Load dotenv into process object
dotenv.config();

const sendEmail = async (to, resetToken) => {
  try {
    //!create a transport object
    const transport = nodeMailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.APP_PWD,
      },
    });
    //!Create the message to be send
    const message = {
      to,
      subject: "Password Reset Token",
      html: `<p>You are receiving this email because you (or someone else) have requested the reset of a password.</p>
        <p>Please click on the following link, or paste this into your browser to complete the process:</p>
        <p>https://localhost:3000/reset-password/${resetToken}</p>
        <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>`        
      };
      //! Send the mail
      const info = await transport.sendMail(message);
      
      
  } catch (error) {
      console.log(error);
      throw new Error("Email sending Failed");
  }
};
module.exports = sendEmail;